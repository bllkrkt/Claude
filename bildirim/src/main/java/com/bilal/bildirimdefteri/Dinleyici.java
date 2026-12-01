package com.bilal.bildirimdefteri;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.Icon;
import android.net.Uri;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Parcelable;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Telefona düşen bildirimleri yakalar ve yerel veritabanına yazar.
 * Sadece okur: hiçbir bildirime dokunmaz, hiçbir yere bir şey göndermez.
 */
public class Dinleyici extends NotificationListenerService {
    /** Uygulama açıkken yeni kayıt gelince haber verilir. */
    public static volatile Runnable onNew;
    public static volatile boolean connected;

    private static final Pattern DELETED = Pattern.compile(
            "^(bu mesaj silindi|bu mesajı sildiniz|this message was deleted|you deleted this message|mensaje eliminado|message supprimé|nachricht wurde gelöscht)\\.?$",
            Pattern.CASE_INSENSITIVE);

    /** Bildirim anahtarı → o anda bildirimde görünen mesajlar (hash → zaman). */
    private final Map<String, LinkedHashMap<String, Long>> shown = new HashMap<>();
    private final Map<String, String> names = new HashMap<>();
    private int sincePrune = 0;
    /** Profil resmi en fazla saatte bir yenilenir. */
    private final Map<String, Long> avAt = new HashMap<>();

    /** Tanılama: ne zaman bağlandı, son gelen bildirim, kaç tane görüldü/kaydedildi, son hata. */
    private SharedPreferences diag() { return getSharedPreferences("tani", Context.MODE_PRIVATE); }

    @Override
    public void onListenerConnected() {
        connected = true;
        diag().edit().putLong("conAt", System.currentTimeMillis()).apply();
        // Bağlanınca ekranda duranları da kaydet (uygulama sonradan açıldıysa kaçmasın).
        try {
            StatusBarNotification[] a = getActiveNotifications();
            if (a != null) for (StatusBarNotification s : a) handle(s);
        } catch (Exception ignored) { }
        ping();
    }

    @Override
    public void onListenerDisconnected() {
        connected = false;
        diag().edit().putLong("discAt", System.currentTimeMillis()).apply();
        if (Build.VERSION.SDK_INT >= 24) {
            try { requestRebind(new android.content.ComponentName(this, Dinleyici.class)); } catch (Exception ignored) { }
        }
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        connected = true;
        SharedPreferences d = diag();
        SharedPreferences.Editor e = d.edit().putLong("lastEvt", System.currentTimeMillis())
                .putString("lastPkg", String.valueOf(sbn.getPackageName())).putInt("seen", d.getInt("seen", 0) + 1);
        try {
            if (handle(sbn)) { e.putInt("kept", d.getInt("kept", 0) + 1); ping(); }
        } catch (Throwable t) {
            StackTraceElement[] st = t.getStackTrace();
            e.putString("err", new java.text.SimpleDateFormat("dd.MM HH:mm", java.util.Locale.US).format(new java.util.Date())
                    + " · " + t + (st.length > 0 ? " @ " + st[0] : ""));
        }
        e.apply();
    }

    @Override
    public void onNotificationRemoved(StatusBarNotification sbn, RankingMap rm, int reason) {
        try {
            String key = sbn.getKey();
            shown.remove(key);
            // 8 = REASON_APP_CANCEL, 9 = REASON_APP_CANCEL_ALL: uygulama bildirimi kendisi geri çekti.
            Db.get(this).markRemoved(key, reason);
        } catch (Exception ignored) { }
    }

    private static void ping() {
        Runnable r = onNew;
        if (r != null) try { r.run(); } catch (Exception ignored) { }
    }

    private String appName(String pkg) {
        String n = names.get(pkg);
        if (n != null) return n;
        try {
            PackageManager pm = getPackageManager();
            ApplicationInfo ai = pm.getApplicationInfo(pkg, 0);
            n = String.valueOf(pm.getApplicationLabel(ai));
        } catch (Exception e) { n = pkg; }
        names.put(pkg, n);
        return n;
    }

    private static String s(CharSequence c) { return c == null ? "" : c.toString().trim(); }

    /** true = yeni bir şey kaydedildi. */
    private boolean handle(StatusBarNotification sbn) {
        String pkg = sbn.getPackageName();
        if (pkg == null) return false;
        Notification n = sbn.getNotification();
        if (n == null) return false;
        // Kendi bildirimlerimizi kaydetme; sadece Ayarlar'daki "Test bildirimi" hariç.
        if (pkg.equals(getPackageName()) && (n.extras == null || !n.extras.getBoolean("bd_test", false))) return false;
        int fl = n.flags;
        // Kalıcı/servis bildirimleri (müzik çalar, indirme, VPN…) ve grup özetleri gürültü.
        if ((fl & Notification.FLAG_ONGOING_EVENT) != 0 || (fl & Notification.FLAG_FOREGROUND_SERVICE) != 0) return false;
        if ((fl & Notification.FLAG_GROUP_SUMMARY) != 0) return false;
        if (Notification.CATEGORY_PROGRESS.equals(n.category) || Notification.CATEGORY_TRANSPORT.equals(n.category)) return false;
        Db db = Db.get(this);
        if (db.ignored(pkg)) return false;
        SharedPreferences p = getSharedPreferences("ayar", Context.MODE_PRIVATE);
        if (p.getBoolean("sysOff", true) && (pkg.equals("android") || pkg.equals("com.android.systemui"))) return false;

        Bundle x = n.extras;
        if (x == null) return false;
        String title = s(x.getCharSequence(Notification.EXTRA_TITLE));
        String text = s(x.getCharSequence(Notification.EXTRA_TEXT));
        String big = s(x.getCharSequence(Notification.EXTRA_BIG_TEXT));
        String sub = s(x.getCharSequence(Notification.EXTRA_SUB_TEXT));
        String conv = s(x.getCharSequence(Notification.EXTRA_CONVERSATION_TITLE));
        boolean grp = x.getBoolean("android.isGroupConversation", false);
        if (big.length() > text.length()) text = big;
        String app = appName(pkg);
        String key = sbn.getKey();
        long now = System.currentTimeMillis();

        boolean saved = false;
        Parcelable[] msgs0 = x.getParcelableArray(Notification.EXTRA_MESSAGES);
        saveAv(pkg + "|" + (msgs0 != null && msgs0.length > 0 ? (conv.isEmpty() ? title : conv) : title), x);
        Parcelable[] msgs = x.getParcelableArray(Notification.EXTRA_MESSAGES);
        if (msgs != null && msgs.length > 0) {
            // Mesajlaşma uygulaması (WhatsApp, Telegram, Instagram, SMS…): her mesajı ayrı kaydet.
            if (conv.isEmpty()) conv = title;
            LinkedHashMap<String, Long> cur = new LinkedHashMap<>();
            ArrayList<Object[]> fresh = new ArrayList<>();
            for (Parcelable pa : msgs) {
                if (!(pa instanceof Bundle)) continue;
                Bundle b = (Bundle) pa;
                String mt = s(b.getCharSequence("text"));
                long time = b.getLong("time", now);
                String snd = s(b.getCharSequence("sender"));
                if (snd.isEmpty() && Build.VERSION.SDK_INT >= 28) {
                    try {
                        Object person = b.getParcelable("sender_person");
                        if (person instanceof android.app.Person) snd = s(((android.app.Person) person).getName());
                    } catch (Exception ignored) { }
                }
                if (snd.isEmpty()) snd = grp ? "" : conv;
                Uri mu = null;
                String mime = b.getString("type", "");
                if (mime != null && mime.startsWith("image/")) {
                    try { Object u = b.getParcelable("uri"); if (u instanceof Uri) mu = (Uri) u; } catch (Exception ignored) { }
                }
                if (mt.isEmpty() && mu != null) mt = "📷";
                if (mt.isEmpty()) continue;
                String h = pkg + "|" + conv + "|" + snd + "|" + time + "|" + mt.hashCode();
                cur.put(h, time);
                ContentValues v = base(pkg, app, title, mt, sub, conv, snd, grp, true, time, now, key, h);
                long id = db.add(v, 0);
                if (mu != null) {
                    long rid = id > 0 ? id : db.idByHash(h);
                    if (rid > 0 && !db.hasImg(rid) && saveUri(rid, mu)) saved = true;
                }
                if (id > 0) {
                    saved = true;
                    fresh.add(new Object[]{h, time});
                    if (DELETED.matcher(mt).matches()) {
                        db.flagHash(h, 2);
                        db.flagLastFrom(pkg, conv, snd, id);
                    } else checkWords(p, app, snd.isEmpty() ? conv : snd, mt);
                }
            }
            // Silinen mesaj tahmini: bildirim güncellendi ve önceden görünen bir mesaj kayboldu.
            LinkedHashMap<String, Long> old = shown.get(key);
            if (old != null) {
                long oldestKept = Long.MAX_VALUE;
                for (Long t : cur.values()) oldestKept = Math.min(oldestKept, t);
                for (Map.Entry<String, Long> e : old.entrySet()) {
                    if (cur.containsKey(e.getKey())) continue;
                    // Aynı kişi + aynı zamanlı yeni metin geldiyse mesaj silinmedi, DÜZENLENDİ: eski hâli işaretle.
                    String pre = e.getKey().substring(0, e.getKey().lastIndexOf('|') + 1);
                    boolean edit = false;
                    for (String k : cur.keySet()) if (k.startsWith(pre)) { edit = true; break; }
                    if (edit) { db.flagHash(e.getKey(), 3); continue; }
                    // Yeni mesaj gelmediyse ya da kaybolan mesajdan daha eski bir mesaj hâlâ duruyorsa
                    // bu "liste doldu, en eski düştü" değil: mesaj geri çekilmiş.
                    if (fresh.isEmpty() || oldestKept <= e.getValue()) {
                        if (!cur.isEmpty() && db.flagHash(e.getKey(), 1) > 0) alertDeleted(p, app, e.getKey());
                    }
                }
            }
            shown.put(key, cur);
        } else {
            CharSequence[] lines = x.getCharSequenceArray(Notification.EXTRA_TEXT_LINES);
            if (lines != null && lines.length > 0 && text.length() < 2) {
                StringBuilder sb = new StringBuilder();
                for (CharSequence l : lines) { if (sb.length() > 0) sb.append('\n'); sb.append(s(l)); }
                text = sb.toString();
            }
            if (title.isEmpty() && text.isEmpty()) return false;
            String h = pkg + "|" + title + "|" + text.hashCode();
            ContentValues v = base(pkg, app, title, text, sub, null, null, false, false, sbn.getPostTime(), now, key, h);
            // Aynı içerik 30 dk içinde tekrar gelirse (güncelleme) ikinci kez yazma.
            long id = db.add(v, 30 * 60000L);
            saved = id > 0;
            if (saved) {
                Bitmap pic = bmp(x, Notification.EXTRA_PICTURE);
                if (pic != null) saveBmp(id, pic);
                checkWords(p, app, title, text);
            }
        }
        if (saved && ++sincePrune > 200) {
            sincePrune = 0;
            db.prune(p.getInt("days", 60));
        }
        return saved;
    }

    // ---------- fotoğraf ----------
    private Bitmap bmp(Bundle x, String k) {
        try {
            Object o = x.get(k);
            if (o instanceof Bitmap) return (Bitmap) o;
            if (o instanceof Icon) return toBmp(((Icon) o).loadDrawable(this));
            if (k.equals(Notification.EXTRA_PICTURE) && Build.VERSION.SDK_INT >= 31) {
                Object i = x.get("android.pictureIcon");
                if (i instanceof Icon) return toBmp(((Icon) i).loadDrawable(this));
            }
        } catch (Exception ignored) { }
        return null;
    }

    private static Bitmap toBmp(Drawable d) {
        if (d == null) return null;
        if (d instanceof BitmapDrawable) return ((BitmapDrawable) d).getBitmap();
        int w = Math.max(1, Math.min(512, d.getIntrinsicWidth())), h = Math.max(1, Math.min(512, d.getIntrinsicHeight()));
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        d.setBounds(0, 0, w, h);
        d.draw(new Canvas(b));
        return b;
    }

    private static Bitmap fit(Bitmap b, int max) {
        int w = b.getWidth(), h = b.getHeight();
        if (w <= max && h <= max) return b;
        float k = (float) max / Math.max(w, h);
        return Bitmap.createScaledBitmap(b, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), true);
    }

    private boolean saveBmp(long id, Bitmap b) {
        if (b == null || b.getWidth() < 8) return false;
        String name = id + ".jpg";
        try (FileOutputStream o = new FileOutputStream(new File(Db.get(this).imgDir, name))) {
            fit(b, 1280).compress(Bitmap.CompressFormat.JPEG, 82, o);
            Db.get(this).setImg(id, name);
            return true;
        } catch (Exception e) { return false; }
    }

    /** Mesajlaşma uygulamasının fotoğraf adresi (bildirim dinleyicisine okuma izni verilir; verilmezse sessizce geçer). */
    private boolean saveUri(long id, Uri u) {
        try (InputStream in = getContentResolver().openInputStream(u)) {
            if (in == null) return false;
            BitmapFactory.Options o = new BitmapFactory.Options();
            Bitmap b = BitmapFactory.decodeStream(in, null, o);
            return saveBmp(id, b);
        } catch (Throwable e) { return false; }
    }

    private void saveAv(String k, Bundle x) {
        Long t = avAt.get(k);
        if (t != null && System.currentTimeMillis() - t < 3600000L) return;
        Bitmap b = bmp(x, Notification.EXTRA_LARGE_ICON);
        if (b == null) b = bmp(x, Notification.EXTRA_LARGE_ICON_BIG);
        if (b == null) return;
        avAt.put(k, System.currentTimeMillis());
        String name = Integer.toHexString(k.hashCode()) + ".png";
        try (FileOutputStream o = new FileOutputStream(new File(Db.get(this).avDir, name))) {
            fit(b, 160).compress(Bitmap.CompressFormat.PNG, 100, o);
            Db.get(this).setAv(k, name);
        } catch (Exception ignored) { }
    }

    // ---------- bizim bildirimlerimiz ----------
    private void post(int id, String ch, String chName, String title, String text, String tab) {
        try {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(ch) == null)
                nm.createNotificationChannel(new NotificationChannel(ch, chName, NotificationManager.IMPORTANCE_DEFAULT));
            Intent i = new Intent(this, MainActivity.class).putExtra("tab", tab).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent pi = PendingIntent.getActivity(this, id, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, ch) : new Notification.Builder(this);
            nb.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText(text)
                    .setStyle(new Notification.BigTextStyle().bigText(text)).setAutoCancel(true).setContentIntent(pi)
                    .setColor(0xFF1F6FEB);
            nm.notify(id, nb.build());
        } catch (Exception ignored) { }
    }

    private void alertDeleted(SharedPreferences p, String app, String hash) {
        if (!p.getBoolean("delNotif", true)) return;
        String[] r = Db.get(this).info(hash);
        if (r == null) return;
        String who = !r[0].isEmpty() ? r[0] : r[2];
        if (!r[2].isEmpty() && !r[2].equals(who)) who = who + " (" + r[2] + ")";
        post(hash.hashCode(), "sil", "Silinen mesajlar", app + ": " + who + " bir mesaj sildi",
                r[3].isEmpty() ? r[1] : "📷 Fotoğraf " + (r[1].equals("📷") ? "" : r[1]), "del");
    }

    private void checkWords(SharedPreferences p, String app, String who, String text) {
        String kw = p.getString("kw", "");
        if (kw.trim().isEmpty() || text == null) return;
        String low = (who + " " + text).toLowerCase(new java.util.Locale("tr"));
        for (String w : kw.split(",")) {
            String t = w.trim().toLowerCase(new java.util.Locale("tr"));
            if (t.length() >= 2 && low.contains(t)) {
                post(("kw" + who + text).hashCode(), "kw", "Anahtar kelime", "“" + w.trim() + "” geçti · " + app, who + ": " + text, "feed");
                return;
            }
        }
    }

    private static ContentValues base(String pkg, String app, String title, String text, String sub, String conv, String sender,
                                      boolean grp, boolean msg, long ts, long saved, String key, String hash) {
        ContentValues v = new ContentValues();
        v.put("pkg", pkg); v.put("app", app); v.put("title", title); v.put("text", text); v.put("sub", sub);
        if (conv != null) v.put("conv", conv);
        if (sender != null) v.put("sender", sender);
        v.put("grp", grp ? 1 : 0); v.put("msg", msg ? 1 : 0);
        v.put("ts", ts > 0 ? ts : saved); v.put("saved", saved); v.put("nkey", key); v.put("hash", hash);
        return v;
    }
}
