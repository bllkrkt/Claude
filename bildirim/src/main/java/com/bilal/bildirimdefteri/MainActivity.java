package com.bilal.bildirimdefteri;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private WebView web;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private boolean pending;

    private String startTab;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        startTab = getIntent() != null ? getIntent().getStringExtra("tab") : null;
        build();
    }

    /** Silinen mesaj bildirimine dokununca ilgili sekmeye git. */
    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String t = i.getStringExtra("tab");
        if (t != null && web != null) web.evaluateJavascript("window.goTab&&goTab('" + t.replaceAll("[^a-z]", "") + "')", null);
    }

    private void build() {
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .addPathHandler("/img/", new WebViewAssetLoader.InternalStoragePathHandler(this, Db.get(this).imgDir))
                .addPathHandler("/av/", new WebViewAssetLoader.InternalStoragePathHandler(this, Db.get(this).avDir)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                try { ((android.view.ViewGroup) v.getParent()).removeView(v); } catch (Exception ignored) { }
                v.destroy();
                build();
                return true;
            }
        });
        web.setBackgroundColor(0xFF0E1116);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.loadUrl("https://appassets.androidplatform.net/assets/index.html");
        setContentView(web);
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Yeni kayıt gelince ekrandaki listeyi tazele (sık gelirse birleştir).
        Dinleyici.onNew = () -> {
            if (pending) return;
            pending = true;
            ui.postDelayed(() -> {
                pending = false;
                if (web != null) web.evaluateJavascript("window.onNew&&onNew()", null);
            }, 400);
        };
        if (web != null) web.evaluateJavascript("window.onResume&&onResume()", null);
        if (enabled() && !Dinleyici.connected && Build.VERSION.SDK_INT >= 24) {
            try { NotificationListenerService.requestRebind(new ComponentName(this, Dinleyici.class)); } catch (Exception ignored) { }
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        Dinleyici.onNew = null;
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("window.__onBack?__onBack():0", v -> {
            if (!"true".equals(v)) moveTaskToBack(true);
        });
    }

    private boolean enabled() {
        String f = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
        return f != null && f.contains(new ComponentName(this, Dinleyici.class).flattenToString());
    }

    private SharedPreferences prefs() { return getSharedPreferences("ayar", Context.MODE_PRIVATE); }

    private void open(Intent i) {
        try { i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); } catch (Exception ignored) { }
    }

    private class Bridge {
        @JavascriptInterface
        public String status() {
            JSONObject o = Db.get(MainActivity.this).stats();
            try {
                o.put("enabled", enabled());
                o.put("connected", Dinleyici.connected);
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                o.put("battery", Build.VERSION.SDK_INT < 23 || pm.isIgnoringBatteryOptimizations(getPackageName()));
                o.put("sdk", Build.VERSION.SDK_INT);
                o.put("maker", Build.MANUFACTURER);
                o.put("notif", notifOk());
                SharedPreferences d = getSharedPreferences("tani", Context.MODE_PRIVATE);
                for (String k : new String[]{"conAt", "discAt", "lastEvt"}) o.put(k, d.getLong(k, 0));
                o.put("seen", d.getInt("seen", 0));
                o.put("kept", d.getInt("kept", 0));
                o.put("lastPkg", d.getString("lastPkg", ""));
                o.put("err", d.getString("err", ""));
            } catch (Exception ignored) { }
            return o.toString();
        }

        /** Bildirimden açıldıysa gidilecek sekme (bir kez). */
        @JavascriptInterface
        public String startTab() { String t = startTab; startTab = null; return t == null ? "" : t; }

        @JavascriptInterface
        public boolean notifOk() {
            return Build.VERSION.SDK_INT < 33 || checkSelfPermission("android.permission.POST_NOTIFICATIONS") == android.content.pm.PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface
        public void askNotif() {
            if (Build.VERSION.SDK_INT < 33) return;
            runOnUiThread(() -> {
                if (shouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS") || !prefs().getBoolean("askedN", false)) {
                    prefs().edit().putBoolean("askedN", true).apply();
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 7);
                } else {
                    open(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
                }
            });
        }

        /** Kayıtlı fotoğrafı Resimler/BildirimDefteri klasörüne kopyalar. */
        @JavascriptInterface
        public String saveImg(String file) {
            File f = new File(Db.get(MainActivity.this).imgDir, file.replaceAll("[^0-9a-z.]", ""));
            if (!f.exists()) return "";
            String name = "BildirimDefteri-" + System.currentTimeMillis() + ".jpg";
            try (java.io.FileInputStream in = new java.io.FileInputStream(f)) {
                OutputStream os;
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Images.Media.DISPLAY_NAME, name);
                    v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                    v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/BildirimDefteri");
                    Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return "";
                    os = getContentResolver().openOutputStream(uri);
                } else {
                    File dir = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
                    if (dir == null) return "";
                    os = new FileOutputStream(new File(dir, name));
                }
                if (os == null) return "";
                try (OutputStream o = os) {
                    byte[] buf = new byte[16384];
                    int n;
                    while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
                }
                return "Resimler/BildirimDefteri";
            } catch (Exception e) { return ""; }
        }

        /** Kendi kendine test: bir bildirim gönderir, dinleyici yakalarsa listeye düşer. "" = gönderildi, "izin" = bildirim izni yok. */
        @JavascriptInterface
        public String testNotif() {
            if (!notifOk()) return "izin";
            try {
                android.app.NotificationManager nm = getSystemService(android.app.NotificationManager.class);
                if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel("test") == null)
                    nm.createNotificationChannel(new android.app.NotificationChannel("test", "Test", android.app.NotificationManager.IMPORTANCE_DEFAULT));
                Bundle ex = new Bundle();
                ex.putBoolean("bd_test", true);
                android.app.Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new android.app.Notification.Builder(MainActivity.this, "test")
                        : new android.app.Notification.Builder(MainActivity.this);
                b.setSmallIcon(R.drawable.ic_stat).setContentTitle("Bildirim Defteri testi")
                        .setContentText("Bu bildirim kaydedildiyse her şey çalışıyor. Saat " + new java.text.SimpleDateFormat("HH:mm:ss", java.util.Locale.US).format(new java.util.Date()))
                        .setExtras(ex).setAutoCancel(true).setColor(0xFF1F6FEB);
                if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(15000);
                nm.notify(4242, b.build());
                return "";
            } catch (Exception e) { return "hata: " + e; }
        }

        /** Dinleyiciyi sistemden ayırıp yeniden bağlar (bazı telefonlarda servis takılı kalıyor). */
        @JavascriptInterface
        public void rebind() {
            try {
                android.content.pm.PackageManager pm = getPackageManager();
                ComponentName cn = new ComponentName(MainActivity.this, Dinleyici.class);
                pm.setComponentEnabledSetting(cn, android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED, android.content.pm.PackageManager.DONT_KILL_APP);
                pm.setComponentEnabledSetting(cn, android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED, android.content.pm.PackageManager.DONT_KILL_APP);
                if (Build.VERSION.SDK_INT >= 24) NotificationListenerService.requestRebind(cn);
            } catch (Exception ignored) { }
        }

        /** Telefon markasına göre otomatik başlatma / arka plan ayarı. */
        @JavascriptInterface
        public void openAutostart() {
            String[][] c = {
                    {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
                    {"com.samsung.android.lool", "com.samsung.android.sm.battery.ui.BatteryActivity"},
                    {"com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity"},
                    {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
                    {"com.oplus.battery", "com.oplus.startupapp.view.StartupAppListActivity"},
                    {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
                    {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"}};
            for (String[] x : c) {
                try {
                    Intent i = new Intent().setComponent(new ComponentName(x[0], x[1])).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                    return;
                } catch (Exception ignored) { }
            }
            openAppInfo();
        }

        @JavascriptInterface
        public String list(String f) {
            try { return Db.get(MainActivity.this).list(new JSONObject(f)).toString(); } catch (Exception e) { return "[]"; }
        }

        @JavascriptInterface
        public String apps() { return Db.get(MainActivity.this).apps().toString(); }

        @JavascriptInterface
        public String convs(String pkg) { return Db.get(MainActivity.this).convs(pkg).toString(); }

        /** Uygulama simgesi (data:image/png;base64,…), yoksa boş. */
        @JavascriptInterface
        public String icon(String pkg) {
            try {
                Drawable d = getPackageManager().getApplicationIcon(pkg);
                int z = 96;
                Bitmap bm = Bitmap.createBitmap(z, z, Bitmap.Config.ARGB_8888);
                Canvas c = new Canvas(bm);
                d.setBounds(0, 0, z, z);
                d.draw(c);
                ByteArrayOutputStream bo = new ByteArrayOutputStream();
                bm.compress(Bitmap.CompressFormat.PNG, 100, bo);
                return "data:image/png;base64," + Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public void openAccess() { open(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")); }

        /** Android 13+: dışarıdan kurulan uygulamada "Kısıtlanmış ayarlara izin ver" buradan açılır. */
        @JavascriptInterface
        public void openAppInfo() {
            open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
        }

        @JavascriptInterface
        public void openBattery() {
            if (Build.VERSION.SDK_INT < 23) return;
            Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()));
            try { startActivity(i); } catch (Exception e) { open(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); }
        }

        @JavascriptInterface
        public boolean openApp(String pkg) {
            Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
            if (i == null) return false;
            open(i);
            return true;
        }

        @JavascriptInterface
        public void copy(String t) {
            ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            cm.setPrimaryClip(ClipData.newPlainText("bildirim", t));
        }

        @JavascriptInterface
        public void share(String t) {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_TEXT, t);
            open(Intent.createChooser(i, "Paylaş"));
        }

        @JavascriptInterface
        public void del(long id) { Db.get(MainActivity.this).del(id); }

        @JavascriptInterface
        public void delApp(String pkg) { Db.get(MainActivity.this).delApp(pkg); }

        @JavascriptInterface
        public void unflag(long id) { Db.get(MainActivity.this).unflag(id); }

        @JavascriptInterface
        public int unflagAll() { return Db.get(MainActivity.this).unflagAll(); }

        @JavascriptInterface
        public void delAll() { Db.get(MainActivity.this).delAll(); }

        @JavascriptInterface
        public void star(long id, boolean on) { Db.get(MainActivity.this).star(id, on); }

        @JavascriptInterface
        public void setIgnore(String pkg, boolean on) { Db.get(MainActivity.this).setIgnore(pkg, on); }

        @JavascriptInterface
        public String getPref(String k, String def) {
            Object v = prefs().getAll().get(k);
            return v == null ? def : String.valueOf(v);
        }

        @JavascriptInterface
        public void setPref(String k, String v) {
            SharedPreferences.Editor e = prefs().edit();
            if (k.equals("days")) { e.putInt(k, Integer.parseInt(v)); Db.get(MainActivity.this).prune(Integer.parseInt(v)); }
            else if (k.equals("sysOff") || k.equals("delNotif")) e.putBoolean(k, "true".equals(v));
            else e.putString(k, v);
            e.apply();
        }

        /** Kayıtları metin olarak İndirilenler'e yazar; yazılan yeri döndürür. */
        @JavascriptInterface
        public String export(String pkg) {
            String name = "BildirimDefteri-" + new java.text.SimpleDateFormat("yyyyMMdd-HHmm", java.util.Locale.US).format(new java.util.Date()) + ".txt";
            return saveFile(name, Db.get(MainActivity.this).exportText(pkg));
        }

        private String saveFile(String name, String content) {
            byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                    v.put(MediaStore.Downloads.MIME_TYPE, "text/plain");
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return "";
                    try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                        if (os == null) return "";
                        os.write(bytes);
                    }
                    return "İndirilenler/" + name;
                } else {
                    File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    if (dir == null) return "";
                    File f = new File(dir, name);
                    try (FileOutputStream os = new FileOutputStream(f)) { os.write(bytes); }
                    return f.getAbsolutePath();
                }
            } catch (Exception e) { return ""; }
        }
    }
}
