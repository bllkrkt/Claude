package com.bilal.bildirimdefteri;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;

/** Bildirim kayıtları (yerel SQLite, internete hiçbir şey gitmez). */
public class Db extends SQLiteOpenHelper {
    private static Db inst;

    public static synchronized Db get(Context c) {
        if (inst == null) inst = new Db(c.getApplicationContext());
        return inst;
    }

    /** Fotoğraflar files/img, profil resimleri files/av altında. */
    public final java.io.File imgDir, avDir;

    private Db(Context c) {
        super(c, "defter.db", null, 2);
        imgDir = new java.io.File(c.getFilesDir(), "img");
        avDir = new java.io.File(c.getFilesDir(), "av");
        imgDir.mkdirs();
        avDir.mkdirs();
    }

    @Override
    public void onCreate(SQLiteDatabase d) {
        // flag: 0 normal, 1 silinmiş olabilir, 2 "bu mesaj silindi" işareti, 3 düzenlenmiş mesajın eski hâli
        d.execSQL("CREATE TABLE n (id INTEGER PRIMARY KEY AUTOINCREMENT, pkg TEXT, app TEXT, title TEXT, text TEXT," +
                " sub TEXT, conv TEXT, sender TEXT, grp INTEGER DEFAULT 0, msg INTEGER DEFAULT 0, ts INTEGER, saved INTEGER," +
                " nkey TEXT, hash TEXT, flag INTEGER DEFAULT 0, removed INTEGER DEFAULT 0, why INTEGER DEFAULT 0, star INTEGER DEFAULT 0)");
        d.execSQL("CREATE INDEX n_ts ON n(ts)");
        d.execSQL("CREATE INDEX n_pkg ON n(pkg, ts)");
        d.execSQL("CREATE INDEX n_hash ON n(hash)");
        d.execSQL("CREATE INDEX n_key ON n(nkey)");
        d.execSQL("CREATE TABLE ign (pkg TEXT PRIMARY KEY)");
        v2(d);
    }

    /** v1.1: fotoğraf sütunu + profil resmi tablosu. */
    private static void v2(SQLiteDatabase d) {
        try { d.execSQL("ALTER TABLE n ADD COLUMN img TEXT"); } catch (Exception ignored) { }
        d.execSQL("CREATE TABLE IF NOT EXISTS av (k TEXT PRIMARY KEY, file TEXT)");
    }

    @Override
    public void onUpgrade(SQLiteDatabase d, int o, int n) { if (o < 2) v2(d); }

    // ---------- yazma ----------

    /** Aynı mesaj daha önce kaydedildiyse -1, değilse yeni satır kimliği. */
    public synchronized long add(ContentValues v, long dupWindowMs) {
        SQLiteDatabase d = getWritableDatabase();
        String h = v.getAsString("hash");
        String sel = "hash=?";
        String[] args = {h};
        if (dupWindowMs > 0) {
            sel = "hash=? AND saved>?";
            args = new String[]{h, String.valueOf(System.currentTimeMillis() - dupWindowMs)};
        }
        try (Cursor c = d.query("n", new String[]{"id"}, sel, args, null, null, null, "1")) {
            if (c.moveToFirst()) return -1;
        }
        return d.insert("n", null, v);
    }

    public synchronized int flagHash(String hash, int flag) {
        ContentValues v = new ContentValues();
        v.put("flag", flag);
        return getWritableDatabase().update("n", v, "hash=? AND flag=0", new String[]{hash});
    }

    /** Aynı sohbet + gönderen + metin, 10 dk içinde kayıtlıysa {id, hash}. */
    public synchronized String[] findMsg(String pkg, String conv, String sender, String text, long ts) {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT id, hash FROM n WHERE pkg=? AND IFNULL(conv,'')=? AND IFNULL(sender,'')=? AND text=? AND ts>? AND ts<? ORDER BY id DESC LIMIT 1",
                new String[]{pkg, conv, sender, text, String.valueOf(ts - 600000), String.valueOf(ts + 600000)})) {
            return c.moveToFirst() ? new String[]{String.valueOf(c.getLong(0)), c.getString(1)} : null;
        }
    }

    public synchronized int unflag(long id) {
        return getWritableDatabase().update("n", vals("flag", 0), "id=" + id, null);
    }

    public synchronized int unflagAll() {
        return getWritableDatabase().update("n", vals("flag", 0), "flag=1", null);
    }

    private static ContentValues vals(String k, int v) { ContentValues c = new ContentValues(); c.put(k, v); return c; }

    public synchronized long idByHash(String h) {
        try (Cursor c = getReadableDatabase().query("n", new String[]{"id"}, "hash=?", new String[]{h}, null, null, "id DESC", "1")) {
            return c.moveToFirst() ? c.getLong(0) : -1;
        }
    }

    public synchronized boolean hasImg(long id) {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT IFNULL(img,'') FROM n WHERE id=" + id, null)) {
            return c.moveToFirst() && !c.getString(0).isEmpty();
        }
    }

    public synchronized void setImg(long id, String file) {
        ContentValues v = new ContentValues();
        v.put("img", file);
        getWritableDatabase().update("n", v, "id=" + id, null);
    }

    public synchronized void setAv(String k, String file) {
        getWritableDatabase().execSQL("INSERT OR REPLACE INTO av(k,file) VALUES(?,?)", new Object[]{k, file});
    }

    /** Silindi diye işaretlenen satırın {gönderen, metin, sohbet}. */
    public synchronized String[] info(String h) {
        try (Cursor c = getReadableDatabase().query("n", new String[]{"IFNULL(sender,'')", "IFNULL(text,'')", "IFNULL(conv,'')", "IFNULL(img,'')"}, "hash=?", new String[]{h}, null, null, "id DESC", "1")) {
            return c.moveToFirst() ? new String[]{c.getString(0), c.getString(1), c.getString(2), c.getString(3)} : null;
        }
    }

    private void delFiles(String where, String[] a) {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT img FROM n WHERE img IS NOT NULL AND " + where, a)) {
            while (c.moveToNext()) new java.io.File(imgDir, c.getString(0)).delete();
        } catch (Exception ignored) { }
    }

    public long imgBytes() {
        long t = 0;
        java.io.File[] f = imgDir.listFiles();
        if (f != null) for (java.io.File x : f) t += x.length();
        return t;
    }

    /** "Bu mesaj silindi" gelince aynı sohbette aynı kişinin son mesajını işaretle. */
    public synchronized void flagLastFrom(String pkg, String conv, String sender, long beforeId) {
        SQLiteDatabase d = getWritableDatabase();
        try (Cursor c = d.query("n", new String[]{"id"}, "pkg=? AND IFNULL(conv,'')=? AND IFNULL(sender,'')=? AND id<? AND flag=0",
                new String[]{pkg, conv == null ? "" : conv, sender == null ? "" : sender, String.valueOf(beforeId)}, null, null, "id DESC", "1")) {
            if (c.moveToFirst()) d.execSQL("UPDATE n SET flag=1 WHERE id=" + c.getLong(0));
        }
    }

    public synchronized void markRemoved(String key, int why) {
        ContentValues v = new ContentValues();
        v.put("removed", System.currentTimeMillis());
        v.put("why", why);
        getWritableDatabase().update("n", v, "nkey=? AND removed=0", new String[]{key});
    }

    public synchronized void prune(int days) {
        if (days <= 0) return;
        long lim = System.currentTimeMillis() - days * 86400000L;
        delFiles("saved<? AND star=0", new String[]{String.valueOf(lim)});
        getWritableDatabase().delete("n", "saved<? AND star=0", new String[]{String.valueOf(lim)});
    }

    public synchronized void del(long id) { delFiles("id=" + id, null); getWritableDatabase().delete("n", "id=?", new String[]{String.valueOf(id)}); }

    public synchronized void delApp(String pkg) { delFiles("pkg=?", new String[]{pkg}); getWritableDatabase().delete("n", "pkg=?", new String[]{pkg}); }

    public synchronized void delAll() {
        getWritableDatabase().delete("n", null, null);
        java.io.File[] f = imgDir.listFiles();
        if (f != null) for (java.io.File x : f) x.delete();
    }

    public synchronized void star(long id, boolean on) {
        getWritableDatabase().execSQL("UPDATE n SET star=" + (on ? 1 : 0) + " WHERE id=" + id);
    }

    public synchronized boolean ignored(String pkg) {
        try (Cursor c = getReadableDatabase().query("ign", null, "pkg=?", new String[]{pkg}, null, null, null)) {
            return c.moveToFirst();
        }
    }

    public synchronized void setIgnore(String pkg, boolean on) {
        SQLiteDatabase d = getWritableDatabase();
        if (on) d.execSQL("INSERT OR IGNORE INTO ign(pkg) VALUES(?)", new Object[]{pkg});
        else d.delete("ign", "pkg=?", new String[]{pkg});
    }

    // ---------- okuma ----------

    private static final String COLS = "id,pkg,app,title,text,sub,conv,sender,grp,msg,ts,saved,flag,removed,why,star,img,av";
    private static final String SEL = "n.id,pkg,app,title,text,sub,conv,sender,grp,msg,ts,saved,flag,removed,why,star,IFNULL(img,''),IFNULL(av.file,'')" +
            " FROM n LEFT JOIN av ON av.k=n.pkg||'|'||IFNULL(n.conv,n.title)";

    /** f: {pkg, conv, q, flag(1=silinenler), star, before(id), limit, asc} */
    public synchronized JSONArray list(JSONObject f) {
        ArrayList<String> a = new ArrayList<>();
        StringBuilder w = new StringBuilder("1=1");
        String pkg = f.optString("pkg", "");
        if (!pkg.isEmpty()) { w.append(" AND pkg=?"); a.add(pkg); }
        if (f.has("conv")) { w.append(" AND IFNULL(conv,title)=?"); a.add(f.optString("conv")); }
        String q = f.optString("q", "").trim();
        if (!q.isEmpty()) {
            w.append(" AND (title LIKE ? OR text LIKE ? OR app LIKE ? OR conv LIKE ? OR sender LIKE ?)");
            String l = "%" + q + "%";
            for (int i = 0; i < 5; i++) a.add(l);
        }
        int fl = f.optInt("flag", 0);
        if (fl > 0) w.append(" AND flag=" + fl);
        if (f.optInt("star", 0) == 1) w.append(" AND star=1");
        if (f.optInt("msg", 0) == 1) w.append(" AND msg=1");
        if (f.optInt("img", 0) == 1) w.append(" AND img IS NOT NULL");
        long before = f.optLong("before", 0);
        boolean asc = f.optInt("asc", 0) == 1;
        if (before > 0) { w.append(asc ? " AND n.id>?" : " AND n.id<?"); a.add(String.valueOf(before)); }
        int lim = Math.max(1, Math.min(500, f.optInt("limit", 60)));
        JSONArray out = new JSONArray();
        try (Cursor c = getReadableDatabase().rawQuery("SELECT " + SEL + " WHERE " + w + " ORDER BY n.id " + (asc ? "ASC" : "DESC") + " LIMIT " + lim,
                a.toArray(new String[0]))) {
            while (c.moveToNext()) out.put(row(c));
        } catch (Exception ignored) { }
        return out;
    }

    private static JSONObject row(Cursor c) {
        JSONObject o = new JSONObject();
        try {
            String[] n = COLS.split(",");
            for (int i = 0; i < n.length; i++) {
                if (c.getType(i) == Cursor.FIELD_TYPE_INTEGER) o.put(n[i], c.getLong(i));
                else o.put(n[i], c.isNull(i) ? "" : c.getString(i));
            }
        } catch (Exception ignored) { }
        return o;
    }

    public synchronized JSONArray apps() {
        JSONArray out = new JSONArray();
        String sql = "SELECT pkg, MAX(app), COUNT(*), MAX(ts), SUM(flag=1), MAX(msg), (SELECT 1 FROM ign WHERE ign.pkg=n.pkg) FROM n GROUP BY pkg ORDER BY MAX(ts) DESC";
        try (Cursor c = getReadableDatabase().rawQuery(sql, null)) {
            while (c.moveToNext()) {
                JSONObject o = new JSONObject();
                o.put("pkg", c.getString(0)); o.put("app", c.getString(1)); o.put("cnt", c.getLong(2));
                o.put("last", c.getLong(3)); o.put("del", c.getLong(4)); o.put("msg", c.getLong(5)); o.put("ign", c.isNull(6) ? 0 : 1);
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out;
    }

    /** Bir uygulamanın sohbetleri (mesajlaşma) — son mesajla birlikte. */
    public synchronized JSONArray convs(String pkg) {
        JSONArray out = new JSONArray();
        String sql = "SELECT IFNULL(conv,title) k, COUNT(*), MAX(ts), SUM(flag=1), MAX(grp)," +
                " (SELECT IFNULL(sender,'')||'\u0001'||IFNULL(text,'') FROM n m WHERE m.pkg=n.pkg AND IFNULL(m.conv,m.title)=IFNULL(n.conv,n.title) ORDER BY id DESC LIMIT 1)" +
                ", (SELECT file FROM av WHERE av.k=n.pkg||'|'||IFNULL(n.conv,n.title))" +
                " FROM n WHERE pkg=? GROUP BY k ORDER BY MAX(ts) DESC LIMIT 300";
        try (Cursor c = getReadableDatabase().rawQuery(sql, new String[]{pkg})) {
            while (c.moveToNext()) {
                JSONObject o = new JSONObject();
                o.put("conv", c.isNull(0) ? "" : c.getString(0)); o.put("cnt", c.getLong(1)); o.put("last", c.getLong(2));
                o.put("del", c.getLong(3)); o.put("grp", c.getLong(4));
                String l = c.isNull(5) ? "" : c.getString(5);
                int i = l.indexOf('\u0001');
                o.put("ls", i >= 0 ? l.substring(0, i) : ""); o.put("lt", i >= 0 ? l.substring(i + 1) : l);
                o.put("av", c.isNull(6) ? "" : c.getString(6));
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out;
    }

    public synchronized JSONObject stats() {
        JSONObject o = new JSONObject();
        SQLiteDatabase d = getReadableDatabase();
        try {
            Calendar cal = Calendar.getInstance();
            cal.set(Calendar.HOUR_OF_DAY, 0); cal.set(Calendar.MINUTE, 0); cal.set(Calendar.SECOND, 0); cal.set(Calendar.MILLISECOND, 0);
            long today = cal.getTimeInMillis();
            o.put("total", one(d, "SELECT COUNT(*) FROM n", null));
            o.put("today", one(d, "SELECT COUNT(*) FROM n WHERE ts>=?", new String[]{String.valueOf(today)}));
            o.put("del", one(d, "SELECT COUNT(*) FROM n WHERE flag=1", null));
            o.put("star", one(d, "SELECT COUNT(*) FROM n WHERE star=1", null));
            o.put("imgs", one(d, "SELECT COUNT(*) FROM n WHERE img IS NOT NULL", null));
            o.put("imgMB", Math.round(imgBytes() / 104857.6) / 10.0);
            o.put("apps", one(d, "SELECT COUNT(DISTINCT pkg) FROM n", null));
            o.put("first", one(d, "SELECT IFNULL(MIN(ts),0) FROM n", null));
            JSONArray days = new JSONArray();
            for (int i = 6; i >= 0; i--) {
                long s = today - i * 86400000L;
                days.put(one(d, "SELECT COUNT(*) FROM n WHERE ts>=? AND ts<?", new String[]{String.valueOf(s), String.valueOf(s + 86400000L)}));
            }
            o.put("days", days);
            JSONArray hours = new JSONArray();
            long[] h = new long[24];
            try (Cursor c = d.rawQuery("SELECT ts FROM n WHERE ts>=?", new String[]{String.valueOf(today - 29 * 86400000L)})) {
                Calendar k = Calendar.getInstance();
                while (c.moveToNext()) { k.setTimeInMillis(c.getLong(0)); h[k.get(Calendar.HOUR_OF_DAY)]++; }
            }
            for (long x : h) hours.put(x);
            o.put("hours", hours);
            JSONArray top = new JSONArray();
            try (Cursor c = d.rawQuery("SELECT pkg, MAX(app), COUNT(*) FROM n WHERE ts>=? GROUP BY pkg ORDER BY COUNT(*) DESC LIMIT 6",
                    new String[]{String.valueOf(today - 6 * 86400000L)})) {
                while (c.moveToNext()) {
                    JSONObject t = new JSONObject();
                    t.put("pkg", c.getString(0)); t.put("app", c.getString(1)); t.put("cnt", c.getLong(2));
                    top.put(t);
                }
            }
            o.put("top", top);
            JSONArray ppl = new JSONArray();
            try (Cursor c = d.rawQuery("SELECT pkg, MAX(app), IFNULL(sender,''), COUNT(*) FROM n WHERE msg=1 AND ts>=? AND IFNULL(sender,'')<>'' AND sender<>'Sen'" +
                    " GROUP BY pkg, sender ORDER BY COUNT(*) DESC LIMIT 8", new String[]{String.valueOf(today - 6 * 86400000L)})) {
                while (c.moveToNext()) {
                    JSONObject t = new JSONObject();
                    t.put("pkg", c.getString(0)); t.put("app", c.getString(1)); t.put("who", c.getString(2)); t.put("cnt", c.getLong(3));
                    ppl.put(t);
                }
            }
            o.put("ppl", ppl);
            o.put("edit", one(d, "SELECT COUNT(*) FROM n WHERE flag=3", null));
        } catch (Exception ignored) { }
        return o;
    }

    private static long one(SQLiteDatabase d, String sql, String[] a) {
        try (Cursor c = d.rawQuery(sql, a)) { return c.moveToFirst() ? c.getLong(0) : 0; }
    }

    /** Dışa aktarım için tüm kayıtlar (eskiden yeniye). */
    public synchronized String exportText(String pkg) {
        StringBuilder sb = new StringBuilder();
        java.text.SimpleDateFormat df = new java.text.SimpleDateFormat("dd.MM.yyyy HH:mm", java.util.Locale.getDefault());
        String w = pkg == null || pkg.isEmpty() ? "" : " WHERE pkg=?";
        try (Cursor c = getReadableDatabase().rawQuery("SELECT ts, app, IFNULL(conv,''), IFNULL(sender,''), IFNULL(title,''), IFNULL(text,''), flag FROM n" + w + " ORDER BY ts",
                w.isEmpty() ? null : new String[]{pkg})) {
            while (c.moveToNext()) {
                sb.append('[').append(df.format(new java.util.Date(c.getLong(0)))).append("] ").append(c.getString(1));
                String conv = c.getString(2), snd = c.getString(3), t = c.getString(4);
                if (!conv.isEmpty()) sb.append(" · ").append(conv);
                sb.append(" — ").append(!snd.isEmpty() ? snd : t);
                if (c.getInt(6) == 1) sb.append(" (SİLİNMİŞ OLABİLİR)");
                sb.append(":\n  ").append(c.getString(5).replace("\n", "\n  ")).append("\n");
            }
        }
        return sb.toString();
    }
}
