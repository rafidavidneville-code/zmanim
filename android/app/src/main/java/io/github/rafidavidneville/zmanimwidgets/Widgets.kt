package io.github.rafidavidneville.zmanimwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.time.ZoneId
import kotlin.concurrent.thread

const val ACTION_TICK = "io.github.rafidavidneville.zmanimwidgets.TICK"

/** The three widgets. Each draws from the data the זמנים web app keeps in the account (see Store). */
abstract class BaseWidget : AppWidgetProvider() {
    abstract fun build(c: Context, opts: Bundle?): RemoteViews

    override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) {
        for (id in ids) m.updateAppWidget(id, build(c, m.getAppWidgetOptions(id)))
        if (!Store.stale(c)) return
        val p = goAsync()
        thread {
            try {
                Store.refresh(c)
                Widgets.updateAll(c)
            } catch (e: Exception) {
                // keep showing what we have
            } finally {
                p.finish()
            }
        }
    }

    override fun onAppWidgetOptionsChanged(c: Context, m: AppWidgetManager, id: Int, opts: Bundle) {
        m.updateAppWidget(id, build(c, opts))
    }

    override fun onReceive(c: Context, i: Intent) {
        super.onReceive(c, i)
        if (i.action != ACTION_TICK) return
        val iso = i.getStringExtra("iso") ?: return
        val k = i.getStringExtra("k") ?: return
        Store.setTickLocal(c, iso, k, i.getBooleanExtra("on", true))
        Widgets.updateAll(c)
        val p = goAsync()
        thread {
            try {
                Store.pushTick(c, iso, k)
            } catch (e: Exception) {
                // the tick stays here; the next tick or refresh tries again
            } finally {
                p.finish()
            }
        }
    }
}

class ZmanimWidget : BaseWidget() {
    override fun build(c: Context, opts: Bundle?) = Widgets.zmanim(c, opts)
}

class CalendarWidget : BaseWidget() {
    override fun build(c: Context, opts: Bundle?) = Widgets.calendar(c, opts)
}

class LimudWidget : BaseWidget() {
    override fun build(c: Context, opts: Bundle?) = Widgets.limud(c, opts)
}

object Widgets {
    fun updateAll(c: Context) {
        val m = AppWidgetManager.getInstance(c)
        val all: List<BaseWidget> = listOf(ZmanimWidget(), CalendarWidget(), LimudWidget())
        for (w in all) {
            for (id in m.getAppWidgetIds(ComponentName(c, w.javaClass))) m.updateAppWidget(id, w.build(c, m.getAppWidgetOptions(id)))
        }
    }

    /* ---------- opening the זמנים web app ---------- */

    // The installed web app (a "WebAPK" made by Chrome), if there is one for this address: links then open in it
    // rather than in the browser.
    fun webApp(c: Context, url: String): String? {
        val probe = Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE)
        val found = c.packageManager.queryIntentActivities(probe, PackageManager.MATCH_ALL)
        return found.map { it.activityInfo.packageName }.firstOrNull { it.contains(".webapk") }
    }

    fun openIntent(c: Context, url: String): Intent {
        val i = Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        webApp(c, url)?.let { i.setPackage(it) }
        return i
    }

    private fun openSite(c: Context, url: String, req: Int): PendingIntent =
        PendingIntent.getActivity(c, req, openIntent(c, url), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    private fun openApp(c: Context): PendingIntent =
        PendingIntent.getActivity(c, 1, Intent(c, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    /* ---------- pieces ---------- */

    private fun heightDp(opts: Bundle?): Int = opts?.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0) ?: 0

    // how many rows of rowDp fit under the header and above the footer
    private fun rowsFit(opts: Bundle?, rowDp: Int): Int {
        val h = heightDp(opts)
        return if (h <= 0) 5 else maxOf(1, (h - 66) / rowDp)
    }

    private fun base(c: Context, title: String, url: String, req: Int): RemoteViews {
        val v = RemoteViews(c.packageName, R.layout.widget)
        v.removeAllViews(R.id.list)
        v.setTextViewText(R.id.title, title)
        v.setTextViewText(R.id.sub, "")
        v.setTextViewText(R.id.foot, "")
        v.setViewVisibility(R.id.foot, View.VISIBLE)
        v.setOnClickPendingIntent(R.id.root, openSite(c, url, req))
        return v
    }

    // nothing to show yet: say why, and open this app on a tap
    private fun message(c: Context, v: RemoteViews, text: String) {
        val r = RemoteViews(c.packageName, R.layout.row_msg)
        r.setTextViewText(R.id.a, text)
        v.addView(R.id.list, r)
        v.setOnClickPendingIntent(R.id.root, openApp(c))
    }

    private fun days(d: JSONObject): List<JSONObject> {
        val a = d.optJSONArray("days") ?: return emptyList()
        return (0 until a.length()).mapNotNull { a.optJSONObject(it) }
    }

    private fun todayIso(tz: String): String = try {
        LocalDate.now(ZoneId.of(tz)).toString()
    } catch (e: Exception) {
        LocalDate.now().toString()
    }

    // a list of [text, flag] pairs: the texts, and whether any is flagged
    private fun pairs(a: JSONArray?): Pair<List<String>, Boolean> {
        if (a == null) return Pair(emptyList(), false)
        val out = mutableListOf<String>()
        var flag = false
        for (j in 0 until a.length()) {
            val x = a.optJSONArray(j) ?: continue
            if (x.optString(0).isNotEmpty()) out.add(x.optString(0))
            if (x.optInt(1) == 1) flag = true
        }
        return Pair(out, flag)
    }

    // the data, and today's place in it — or a message, and null
    private fun today(c: Context, v: RemoteViews): Pair<JSONObject, Int>? {
        if (!Store.signedIn(c)) { message(c, v, "Tap to sign in with your זמנים account"); return null }
        val d = Store.data(c)
        if (d == null || d.optInt("v", 1) < 2) { message(c, v, "Open the זמנים app on this phone once while signed in, then tap here"); return null }
        val i0 = days(d).indexOfFirst { it.optString("iso") == todayIso(d.optString("tz", "UTC")) }
        if (i0 < 0) { message(c, v, "Open the זמנים app to bring this up to date"); return null }
        return Pair(d, i0)
    }

    /* ---------- זמנים: like the Today page — the next זמן tinted, the past ones faded ---------- */

    fun zmanim(c: Context, opts: Bundle?): RemoteViews {
        val v = base(c, "זמנים", Store.SITE + "#today", 11)
        val (d, i0) = today(c, v) ?: return v
        val all = days(d)
        val now = System.currentTimeMillis()
        var day = all[i0]
        var z = day.optJSONArray("z") ?: JSONArray()
        var next = (0 until z.length()).firstOrNull { (z.optJSONArray(it)?.optLong(3) ?: 0L) > now } ?: -1
        var when0 = day.optString("date")
        if (next < 0 && i0 + 1 < all.size) {   // after the last זמן of the day: tomorrow's
            day = all[i0 + 1]
            z = day.optJSONArray("z") ?: JSONArray()
            next = 0
            when0 = "Tomorrow"
        }
        v.setTextViewText(R.id.sub, when0 + "\n" + day.optString("hdm"))
        val compact = heightDp(opts) in 1..219
        val fit = rowsFit(opts, if (compact) 29 else 40)
        val start = if (next > 0) next - 1 else 0
        val from = minOf(start, maxOf(0, z.length() - fit))
        val red = c.getColor(R.color.red)
        for (k in from until minOf(z.length(), from + fit)) {
            val e = z.optJSONArray(k) ?: continue
            val layout = when {
                k == next -> if (compact) R.layout.row_zc_next else R.layout.row_z_next
                next >= 0 && k < next -> if (compact) R.layout.row_zc_past else R.layout.row_z_past
                else -> if (compact) R.layout.row_zc else R.layout.row_z
            }
            val r = RemoteViews(c.packageName, layout)
            r.setTextViewText(R.id.a, if (compact) e.optString(0).split(" · ")[0] else e.optString(0))
            if (!compact) r.setTextViewText(R.id.b, e.optString(1))
            r.setTextViewText(R.id.t, e.optString(2))
            if (e.optInt(4) == 1) r.setTextColor(R.id.a, red)
            v.addView(R.id.list, r)
        }
        val (chips, _) = pairs(day.optJSONArray("chips"))
        v.setTextViewText(R.id.foot, (if (chips.isEmpty()) "" else chips.joinToString(" · ") + "  ·  ") + d.optString("place"))
        return v
    }

    /* ---------- לוח: the Hebrew date, then the coming days that have something on them ---------- */

    fun calendar(c: Context, opts: Bundle?): RemoteViews {
        val v = base(c, "לוח", Store.SITE + "#calendar", 12)
        val (d, i0) = today(c, v) ?: return v
        val all = days(d)
        v.setTextViewText(R.id.sub, all[i0].optString("he") + "\n" + all[i0].optString("date"))
        val fit = rowsFit(opts, 44)
        val red = c.getColor(R.color.red)
        var n = 0
        for (k in i0 until all.size) {
            if (n >= fit) break
            val day = all[k]
            val (chips, isRed) = pairs(day.optJSONArray("chips"))
            val more = mutableListOf<String>()
            val times = day.optJSONArray("times") ?: JSONArray()
            for (j in 0 until times.length()) {
                val t = times.optJSONArray(j) ?: continue
                more.add(t.optString(0) + " " + t.optString(1))
            }
            val mine = day.optJSONArray("mine") ?: JSONArray()
            for (j in 0 until mine.length()) {
                val t = mine.optJSONArray(j) ?: continue
                more.add((if (t.optString(0).isNotEmpty()) t.optString(0) + " " else "") + t.optString(1))
            }
            if (chips.isEmpty() && more.isEmpty() && k != i0) continue
            val r = RemoteViews(c.packageName, if (k == i0) R.layout.row_c_today else R.layout.row_c)
            r.setTextViewText(R.id.wd, if (k == i0) "Today" else day.optString("wd"))
            r.setTextViewText(R.id.dn, day.optInt("dn").toString())
            val line1 = if (chips.isNotEmpty()) chips.joinToString(" · ") else day.optString("hdm")
            r.setTextViewText(R.id.a, line1)
            if (isRed) r.setTextColor(R.id.a, red)
            r.setTextViewText(R.id.b, if (more.isEmpty()) (if (chips.isNotEmpty()) day.optString("hdm") else "") else more.joinToString(" · "))
            v.addView(R.id.list, r)
            n++
        }
        v.setTextViewText(R.id.foot, d.optString("place"))
        return v
    }

    /* ---------- לימוד יומי: today's three, as on the checklist page, ticked with a tap ---------- */

    fun limud(c: Context, opts: Bundle?): RemoteViews {
        val v = base(c, "לימוד יומי", Store.SITE + "#daily", 13)
        val (d, i0) = today(c, v) ?: return v
        val day = days(d)[i0]
        val iso = day.optString("iso")
        val items = day.optJSONArray("limud") ?: JSONArray()
        val short = heightDp(opts) in 1..229   // one line a card, and no footer
        var done = 0
        for (j in 0 until items.length()) {
            val item = items.optJSONArray(j) ?: continue
            val k = item.optString(0)
            val on = Store.ticked(c, iso, k)
            if (on) done++
            val r = RemoteViews(c.packageName, if (short) (if (on) R.layout.row_lc_done else R.layout.row_lc) else (if (on) R.layout.row_l_done else R.layout.row_l))
            r.setTextViewText(R.id.a, item.optString(1))
            r.setTextViewText(R.id.b, item.optString(2))
            val tick = Intent(c, LimudWidget::class.java).setAction(ACTION_TICK)
                .putExtra("iso", iso).putExtra("k", k).putExtra("on", !on)
            r.setOnClickPendingIntent(R.id.row, PendingIntent.getBroadcast(c, 100 + j, tick, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            v.addView(R.id.list, r)
        }
        val n = items.length()
        v.setTextViewText(R.id.sub, (if (done == n && n > 0) "כל הכבוד!  " else "") + "$done of $n done\n" + day.optString("hdm"))
        v.setTextViewText(R.id.foot, day.optString("date") + " · tap one to tick it")
        if (short) v.setViewVisibility(R.id.foot, View.GONE)
        return v
    }
}
