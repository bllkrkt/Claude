package com.bilal.bildirimdefteri;

import android.app.Notification;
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

    @Override
    public void onListenerConnected() {
        connected = true;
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
        if (Build.VERSION.SDK_INT >= 24) {
            try { requestRebind(new android.content.ComponentName(this, Dinleyici.class)); } catch (Exception ignored) { }
        }
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        try { if (handle(sbn)) ping(); } catch (Exception ignored) { }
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
        if (pkg == null || pkg.equals(getPackageName())) return false;
        Notification n = sbn.getNotification();
        if (n == null) return false;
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
                if (mt.isEmpty()) continue;
                String h = pkg + "|" + conv + "|" + snd + "|" + time + "|" + mt.hashCode();
                cur.put(h, time);
                ContentValues v = base(pkg, app, title, mt, sub, conv, snd, grp, true, time, now, key, h);
                long id = db.add(v, 0);
                if (id > 0) {
                    saved = true;
                    fresh.add(new Object[]{h, time});
                    if (DELETED.matcher(mt).matches()) {
                        db.flagHash(h, 2);
                        db.flagLastFrom(pkg, conv, snd, id);
                    }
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
                        if (!cur.isEmpty()) db.flagHash(e.getKey(), 1);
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
            saved = db.add(v, 30 * 60000L) > 0;
        }
        if (saved && ++sincePrune > 200) {
            sincePrune = 0;
            db.prune(p.getInt("days", 60));
        }
        return saved;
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
