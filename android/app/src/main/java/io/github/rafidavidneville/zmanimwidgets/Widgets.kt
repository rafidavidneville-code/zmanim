package io.github.rafidavidneville.zmanimwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.text.SpannableString
import android.text.style.StyleSpan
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
    private val DIM = 0x99FFFFFF.toInt()
    private val WHITE = 0xFFFFFFFF.toInt()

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

    private fun bold(s: String): CharSequence {
        val sp = SpannableString(s)
        sp.setSpan(StyleSpan(Typeface.BOLD), 0, s.length, 0)
        return sp
    }

    private fun row(c: Context, layout: Int, a: String, b: String, dim: Boolean = false, strong: Boolean = false): RemoteViews {
        val r = RemoteViews(c.packageName, layout)
        r.setTextViewText(R.id.a, if (strong) bold(a) else a)
        r.setTextViewText(R.id.b, if (strong) bold(b) else b)
        r.setTextColor(R.id.a, if (dim) DIM else WHITE)
        r.setTextColor(R.id.b, if (dim) DIM else WHITE)
        return r
    }

    // how many rows fit, from the widget's height on the home screen
    private fun rowsFit(opts: Bundle?, rowDp: Int): Int {
        val h = opts?.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0) ?: 0
        return if (h <= 0) 5 else maxOf(1, (h - 58) / rowDp)
    }

    private fun base(c: Context, title: String, url: String, req: Int): RemoteViews {
        val v = RemoteViews(c.packageName, R.layout.widget)
        v.removeAllViews(R.id.list)
        v.setTextViewText(R.id.title, title)
        v.setTextViewText(R.id.sub, "")
        v.setTextViewText(R.id.foot, "")
        v.setOnClickPendingIntent(R.id.root, openSite(c, url, req))
        return v
    }

    // nothing to show yet: say why, and open this app on a tap
    private fun message(c: Context, v: RemoteViews, text: String): RemoteViews {
        v.addView(R.id.list, row(c, R.layout.row_cal, text, ""))
        v.setOnClickPendingIntent(R.id.root, openApp(c))
        return v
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

    private fun strings(a: JSONArray?): List<String> =
        if (a == null) emptyList() else (0 until a.length()).map { a.optString(it) }.filter { it.isNotEmpty() }

    // the day to show (today in the data's time zone), or a message
    private fun today(c: Context, v: RemoteViews): Pair<JSONObject, List<JSONObject>>? {
        if (!Store.signedIn(c)) { message(c, v, "Tap to sign in with your זמנים account"); return null }
        val d = Store.data(c)
        if (d == null) { message(c, v, "Open the זמנים app on this phone once while signed in, then tap here"); return null }
        if (days(d).none { it.optString("iso") == todayIso(d.optString("tz", "UTC")) }) {
            message(c, v, "Open the זמנים app to bring this up to date"); return null
        }
        return Pair(d, days(d))
    }

    /* ---------- זמנים: today's zmanim, the next one in bold ---------- */

    fun zmanim(c: Context, opts: Bundle?): RemoteViews {
        val v = base(c, "זמנים", Store.SITE + "#today", 11)
        val (d, all) = today(c, v) ?: return v
        val i0 = all.indexOfFirst { it.optString("iso") == todayIso(d.optString("tz", "UTC")) }
        val now = System.currentTimeMillis()
        var day = all[i0]
        var z = day.optJSONArray("z") ?: JSONArray()
        var next = (0 until z.length()).firstOrNull { (z.optJSONArray(it)?.optLong(2) ?: 0L) > now } ?: -1
        var title = day.optString("date") + " · " + day.optString("he")
        if (next < 0 && i0 + 1 < all.size) {   // after the last זמן of the day: tomorrow's
            day = all[i0 + 1]
            z = day.optJSONArray("z") ?: JSONArray()
            next = 0
            title = "Tomorrow · " + day.optString("he")
        }
        v.setTextViewText(R.id.title, title)
        v.setTextViewText(R.id.sub, d.optString("place"))
        val fit = rowsFit(opts, 21)
        val start = if (next > 0) next - 1 else 0
        val from = minOf(start, maxOf(0, z.length() - fit))
        for (k in from until minOf(z.length(), from + fit)) {
            val e = z.optJSONArray(k) ?: continue
            v.addView(R.id.list, row(c, R.layout.row_two, e.optString(0), e.optString(1), dim = next >= 0 && k < next, strong = k == next))
        }
        v.setTextViewText(R.id.foot, strings(day.optJSONArray("chips")).joinToString(" · "))
        return v
    }

    /* ---------- לוח: the Hebrew date, and the coming days that have something on them ---------- */

    fun calendar(c: Context, opts: Bundle?): RemoteViews {
        val v = base(c, "לוח", Store.SITE + "#calendar", 12)
        val (d, all) = today(c, v) ?: return v
        val i0 = all.indexOfFirst { it.optString("iso") == todayIso(d.optString("tz", "UTC")) }
        v.setTextViewText(R.id.title, all[i0].optString("he"))
        v.setTextViewText(R.id.sub, all[i0].optString("date"))
        val fit = rowsFit(opts, 34)
        var n = 0
        for (k in i0 until all.size) {
            if (n >= fit) break
            val day = all[k]
            val parts = mutableListOf<String>()
            parts.addAll(strings(day.optJSONArray("chips")))
            val times = day.optJSONArray("times") ?: JSONArray()
            for (j in 0 until times.length()) {
                val t = times.optJSONArray(j) ?: continue
                parts.add(t.optString(0) + " " + t.optString(1))
            }
            val mine = day.optJSONArray("mine") ?: JSONArray()
            for (j in 0 until mine.length()) {
                val t = mine.optJSONArray(j) ?: continue
                parts.add((if (t.optString(0).isNotEmpty()) t.optString(0) + " " else "") + t.optString(1))
            }
            if (parts.isEmpty() && k != i0) continue
            val label = when (k) {
                i0 -> "Today"
                i0 + 1 -> "Tomorrow"
                else -> day.optString("date")
            }
            v.addView(R.id.list, row(c, R.layout.row_cal, if (parts.isEmpty()) "—" else parts.joinToString(" · "), label, strong = k == i0))
            n++
        }
        return v
    }

    /* ---------- לימוד יומי: today's three, ticked with a tap ---------- */

    fun limud(c: Context, opts: Bundle?): RemoteViews {
        val v = base(c, "לימוד יומי", Store.SITE + "#daily", 13)
        val (d, all) = today(c, v) ?: return v
        val iso = todayIso(d.optString("tz", "UTC"))
        val day = all.first { it.optString("iso") == iso }
        val items = day.optJSONArray("limud") ?: JSONArray()
        var done = 0
        for (j in 0 until items.length()) {
            val item = items.optJSONArray(j) ?: continue
            val k = item.optString(0)
            val on = Store.ticked(c, iso, k)
            if (on) done++
            val r = RemoteViews(c.packageName, R.layout.row_tick)
            r.setTextViewText(R.id.box, if (on) "☑" else "☐")
            r.setTextViewText(R.id.a, item.optString(1))
            r.setTextViewText(R.id.b, item.optString(2))
            val tick = Intent(c, LimudWidget::class.java).setAction(ACTION_TICK)
                .putExtra("iso", iso).putExtra("k", k).putExtra("on", !on)
            r.setOnClickPendingIntent(R.id.row, PendingIntent.getBroadcast(c, 100 + j, tick, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            v.addView(R.id.list, r)
        }
        v.setTextViewText(R.id.sub, "$done / ${items.length()}")
        v.setTextViewText(R.id.foot, day.optString("date") + " · " + day.optString("he") + " · tap one to tick it")
        return v
    }
}
