package io.github.rafidavidneville.zmanimwidgets

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.style.ForegroundColorSpan
import android.text.style.RelativeSizeSpan
import android.text.style.StyleSpan
import android.text.style.TypefaceSpan
import android.util.SizeF
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.concurrent.thread
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.roundToInt

const val ACTION_TICK = "io.github.rafidavidneville.zmanimwidgets.TICK"
const val ACTION_REFRESH = "io.github.rafidavidneville.zmanimwidgets.REFRESH"
private const val SP = TypedValue.COMPLEX_UNIT_SP

/**
 * The three widgets. Each draws from the data the זמנים web app keeps in the account (see Store), in the site's
 * look. A widget is drawn for each size it can have on the home screen (Android 12 and later tell us every size;
 * before that, its portrait and landscape sizes), and each drawing is fitted to its size: the text is measured, the
 * rows get smaller type and less padding when space is short, a wide widget gets two columns, and a row is never cut
 * in half — what doesn't fit is left off (and the לימוד יומי widget says how many more there are).
 */
abstract class BaseWidget : AppWidgetProvider() {
    abstract fun draw(c: Context, w: Float, h: Float): RemoteViews
    // how many sizes to draw for (each drawing of the sun chart carries a picture, and pictures are limited)
    open val maxSizes = 16

    fun build(c: Context, opts: Bundle?): RemoteViews {
        if (Build.VERSION.SDK_INT >= 31 && opts != null) {
            val sizes = sizesOf(opts)
            if (sizes.isNotEmpty()) return RemoteViews(sizes.distinct().take(maxSizes).associateWith { draw(c, it.width, it.height) })
        }
        val minW = opts?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
        val maxW = opts?.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 0) ?: 0
        val minH = opts?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
        val maxH = opts?.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0) ?: 0
        if (minW <= 0 || maxH <= 0) return draw(c, 250f, 180f)
        // landscape (wide and short), portrait (narrow and tall); a little less than reported, to be safe
        return RemoteViews(draw(c, maxW - 4f, minH - 6f), draw(c, minW - 4f, maxH - 6f))
    }

    @Suppress("DEPRECATION")
    private fun sizesOf(opts: Bundle): List<SizeF> {
        val l: List<SizeF>? = if (Build.VERSION.SDK_INT >= 33) opts.getParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, SizeF::class.java)
            else opts.getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)
        return l ?: emptyList()
    }

    override fun onEnabled(c: Context) = Widgets.schedule(c)
    override fun onDisabled(c: Context) = Widgets.schedule(c)

    override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) {
        for (id in ids) m.updateAppWidget(id, build(c, m.getAppWidgetOptions(id)))
        Widgets.schedule(c)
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
        if (i.action == ACTION_REFRESH) { Widgets.updateAll(c); return }   // every 15 minutes: the sun and the next זמן move on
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
    override fun draw(c: Context, w: Float, h: Float) = Widgets.zmanim(c, w, h)
}

class CalendarWidget : BaseWidget() {
    override fun draw(c: Context, w: Float, h: Float) = Widgets.calendar(c, w, h)
}

class LimudWidget : BaseWidget() {
    override fun draw(c: Context, w: Float, h: Float) = Widgets.limud(c, w, h)
}

class ZmanimAllWidget : BaseWidget() {
    override fun draw(c: Context, w: Float, h: Float) = Widgets.zmanim(c, w, h, true)
}

class SunWidget : BaseWidget() {
    override val maxSizes = 4
    override fun draw(c: Context, w: Float, h: Float) = Widgets.sun(c, w, h)
}

/** Text measured as the home screen will draw it (sizes in sp, lengths in dp). */
class Meas(c: Context) {
    private val dm = c.resources.displayMetrics
    val dpPx = dm.density
    private val spPx = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, 1f, dm)
    private val frank: Typeface = try { c.resources.getFont(R.font.frank_bold) } catch (e: Exception) { Typeface.DEFAULT_BOLD }
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    private fun set(sp: Float, serif: Boolean) {
        paint.typeface = if (serif) frank else Typeface.DEFAULT
        paint.textSize = sp * spPx
    }
    fun w(text: String, sp: Float, serif: Boolean): Float { set(sp, serif); return paint.measureText(text) / dpPx }
    fun lineH(sp: Float, serif: Boolean): Float { set(sp, serif); val f = paint.fontMetrics; return (f.descent - f.ascent) / dpPx }
    // how many lines the text takes at this width (at most max)
    fun lines(text: String, sp: Float, serif: Boolean, width: Float, max: Int): Int =
        if (text.isEmpty()) 0 else minOf(max, maxOf(1, ceil(w(text, sp, serif) / maxOf(1f, width * 0.94f)).toInt()))
    fun px(dp: Float) = (dp * dpPx).toInt()
    // the largest size, from sp down to lo, at which the text fits the width
    fun fit(text: String, sp: Float, lo: Float, serif: Boolean, width: Float): Float {
        var s = sp
        while (s > lo && w(text, s, serif) > width) s -= 0.5f
        return s
    }
}

object Widgets {
    fun updateAll(c: Context) {
        val m = AppWidgetManager.getInstance(c)
        for (w in providers()) {
            for (id in m.getAppWidgetIds(ComponentName(c, w.javaClass))) m.updateAppWidget(id, w.build(c, m.getAppWidgetOptions(id)))
        }
    }

    private fun providers(): List<BaseWidget> = listOf(ZmanimWidget(), ZmanimAllWidget(), CalendarWidget(), LimudWidget(), SunWidget())

    // Redraw every 15 minutes or so while any widget is on the home screen (not waking the phone for it)
    fun schedule(c: Context) {
        val am = c.getSystemService(AlarmManager::class.java) ?: return
        val pi = PendingIntent.getBroadcast(c, 7, Intent(c, ZmanimWidget::class.java).setAction(ACTION_REFRESH),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val m = AppWidgetManager.getInstance(c)
        if (providers().any { m.getAppWidgetIds(ComponentName(c, it.javaClass)).isNotEmpty() }) {
            am.setInexactRepeating(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + AlarmManager.INTERVAL_FIFTEEN_MINUTES,
                AlarmManager.INTERVAL_FIFTEEN_MINUTES, pi)
        } else {
            am.cancel(pi)
        }
    }

    // Hebrew words inside an English line, each kept whole and in order (Unicode isolates), the line left to right
    private val hebRun = Regex("[\\u0590-\\u05FF]+(?:[\\s־][\\u0590-\\u05FF]+)*")
    fun hb(t: String) = "\u200E" + hebRun.replace(t) { "\u2068${it.value}\u2069" }

    private fun styled(sp: SpannableStringBuilder, text: String, color: Int? = null, rel: Float? = null, sans: Boolean = false, bold: Boolean = false): SpannableStringBuilder {
        val at = sp.length
        sp.append(text)
        val end = sp.length
        if (color != null) sp.setSpan(ForegroundColorSpan(color), at, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        if (rel != null) sp.setSpan(RelativeSizeSpan(rel), at, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        if (sans) sp.setSpan(TypefaceSpan("sans-serif"), at, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        if (bold) sp.setSpan(StyleSpan(Typeface.BOLD), at, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        return sp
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

    /* ---------- the frame: header, list, footer ---------- */

    private fun base(c: Context, title: String, url: String, req: Int): RemoteViews {
        val v = RemoteViews(c.packageName, R.layout.widget)
        v.removeAllViews(R.id.list)
        v.setTextViewText(R.id.title, title)
        v.setTextViewText(R.id.sub, "")
        v.setTextViewText(R.id.foot, "")
        v.setViewVisibility(R.id.foot, View.GONE)
        v.setOnClickPendingIntent(R.id.root, openSite(c, url, req))
        return v
    }

    // the header, compact on a small widget; returns its height in dp
    private fun header(v: RemoteViews, m: Meas, w: Float, h: Float, title: String, sub1: String, sub2: String): Float {
        val compact = h < 150f || w < 150f
        val ts = if (compact) 16f else 21f
        v.setTextViewTextSize(R.id.title, SP, ts)
        val subW = w - 30f - m.w(title, ts, true) - 10f
        val twoLines = !compact && sub2.isNotEmpty()
        val sub = if (twoLines) "$sub1\n$sub2" else if (sub2.isEmpty()) sub1 else "$sub1 · $sub2"
        val longest = if (twoLines) (if (m.w(sub1, 12f, false) > m.w(sub2, 12f, false)) sub1 else sub2) else sub
        val ss = m.fit(longest, 12f, 9.5f, false, subW)
        v.setTextViewText(R.id.sub, sub)
        v.setTextViewTextSize(R.id.sub, SP, ss)
        v.setInt(R.id.sub, "setMaxLines", if (twoLines) 2 else 1)
        val pad = if (compact) 4f else 7f
        v.setViewPadding(R.id.head, m.px(16f), m.px(pad), m.px(14f), m.px(pad))
        return 2 * pad + maxOf(m.lineH(ts, true), (if (twoLines) 2 else 1) * m.lineH(ss, false))
    }

    private fun footH(m: Meas) = m.lineH(11f, false) + 11f

    private fun foot(v: RemoteViews, text: String) {
        if (text.isEmpty()) return
        v.setTextViewText(R.id.foot, text)
        v.setViewVisibility(R.id.foot, View.VISIBLE)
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

    // rows into the list, in one column or two (down the first column, then the second)
    private fun place(c: Context, v: RemoteViews, rows: List<RemoteViews>, cols: Int) {
        if (cols < 2) { for (r in rows) v.addView(R.id.list, r); return }
        val pair = RemoteViews(c.packageName, R.layout.row_pair)
        val per = ceil(rows.size / 2.0).toInt()
        rows.forEachIndexed { i, r -> pair.addView(if (i < per) R.id.colA else R.id.colB, r) }
        v.addView(R.id.list, pair)
    }

    /* ---------- זמנים: like the Today page — the next זמן tinted, the past ones faded ---------- */

    private class Lz(val name: Float, val op: Float, val time: Float, val pad: Float)

    // everything: all the day's zmanim in one column (smaller type if need be)
    fun zmanim(c: Context, w: Float, h: Float, everything: Boolean = false): RemoteViews {
        val v = base(c, "זמנים", Store.SITE + "#today", 11)
        val (d, i0) = today(c, v) ?: return v
        val m = Meas(c)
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
        val hd = header(v, m, w, h, "זמנים", when0, day.optString("hdm"))
        val avail = h - hd - 4f - 6f
        val levels = listOf(Lz(15f, 11f, 21f, 4f), Lz(14f, 10f, 18f, 3f), Lz(14f, 0f, 18f, 3f), Lz(12.5f, 0f, 15.5f, 2f), Lz(11.5f, 0f, 14f, 1.5f)) +
            (if (everything) listOf(Lz(10.5f, 0f, 12.5f, 1f), Lz(9.5f, 0f, 11f, 0.5f)) else emptyList())
        fun rowH(l: Lz) = 2 * l.pad + maxOf(m.lineH(l.name, true) + (if (l.op > 0) m.lineH(l.op, false) + 1f else 0f), m.lineH(l.time, true)) + 1f
        fun colW(cols: Int) = (w - 20f - 8f * (cols - 1)) / cols
        val n = z.length()
        var start0 = if (everything) 0 else if (next > 0) next - 1 else 0   // the last one gone stays, faded
        var want = n - start0
        val colsOk = if (everything) listOf(1) else listOf(1, 2).filter { it == 1 || colW(it) >= 140f }
        // the largest type that shows everything still to come, in one column if it can
        var pick: Triple<Lz, Int, Int>? = null
        loop@ for (l in levels) for (cols in colsOk) {
            val per = floor(avail / rowH(l)).toInt()
            if (per * cols >= want) { pick = Triple(l, cols, per); break@loop }
        }
        if (pick == null) {   // not room for them all: from the last one gone, as many as fit
            start0 = if (next > 0) next - 1 else 0
            want = n - start0
        }
        val chosen = pick ?: levels.last().let { Triple(it, colsOk.last(), maxOf(1, floor(avail / rowH(it)).toInt())) }
        val l = chosen.first
        val cols = chosen.second
        val cap = chosen.third * cols
        val start = maxOf(0, start0 - maxOf(0, cap - want))   // room to spare: the earlier ones too
        val end = minOf(n, start + cap)
        val cw = colW(cols)
        val red = c.getColor(R.color.red)
        val rows = mutableListOf<RemoteViews>()
        for (k in start until end) {
            val e = z.optJSONArray(k) ?: continue
            val layout = when {
                k == next -> R.layout.row_z_next
                next >= 0 && k < next -> R.layout.row_z_past
                else -> R.layout.row_z
            }
            val r = RemoteViews(c.packageName, layout)
            val time = e.optString(2)
            val nameW = cw - 16f - m.w(time, l.time, true) - 10f
            var name = e.optString(0)
            var ns = m.fit(name, l.name, l.name * 0.8f, true, nameW)
            if (m.w(name, ns, true) > nameW && name.contains(" · ")) {
                name = name.split(" · ")[0]
                ns = m.fit(name, l.name, l.name * 0.8f, true, nameW)
            }
            val op = e.optString(1)
            // no line for the opinion: beside the name if there's room (so two times for one זמן can be told apart)
            val opSize = maxOf(8.5f, ns * 0.72f)
            if (l.op <= 0f && op.isNotEmpty() && m.w(name, ns, true) + 8f + m.w(op, opSize, false) <= nameW) {
                val sp = SpannableStringBuilder("\u200E\u2068$name\u2069  ")
                styled(sp, hb(op), c.getColor(R.color.mute), opSize / ns, sans = true)
                r.setTextViewText(R.id.a, sp)
            } else {
                r.setTextViewText(R.id.a, name)
            }
            r.setTextViewTextSize(R.id.a, SP, ns)
            if (l.op > 0 && op.isNotEmpty()) {
                r.setTextViewText(R.id.b, hb(op))
                r.setTextViewTextSize(R.id.b, SP, m.fit(op, l.op, 9f, false, nameW))
                r.setViewVisibility(R.id.b, View.VISIBLE)
            } else {
                r.setViewVisibility(R.id.b, View.GONE)
            }
            r.setTextViewText(R.id.t, time)
            r.setTextViewTextSize(R.id.t, SP, l.time)
            r.setViewPadding(R.id.row, m.px(8f), m.px(l.pad), m.px(8f), m.px(l.pad))
            if (e.optInt(4) == 1) r.setTextColor(R.id.a, red)
            rows.add(r)
        }
        place(c, v, rows, cols)
        // the day's chagim and the place, if there's room for them
        val used = ceil(rows.size / cols.toDouble()).toFloat() * rowH(l)
        val (chips, _) = pairs(day.optJSONArray("chips"))
        if (avail - used >= footH(m)) foot(v, (if (chips.isEmpty()) "" else chips.joinToString(" · ") + "  ·  ") + d.optString("place"))
        return v
    }

    /* ---------- לוח: the Hebrew date, then the coming days that have something on them ---------- */

    private class Lc(val wd: Float, val dn: Float, val l1: Float, val l2: Float, val l2max: Int, val pad: Float, val oneLine: Boolean)
    private class CalDay(val k: Int, val chips: List<String>, val red: Boolean, val more: List<String>)

    // An item that keeps its own direction (Hebrew or English) inside a line of the other, and a count of the rest
    private fun iso(t: String) = "\u2068$t\u2069"
    private fun cnt(n: Int) = "\u2066+$n\u2069"
    private fun withCount(p: Pair<String, Int>) = if (p.second > 0) p.first + " · " + cnt(p.second) else p.first

    // As many whole items as fit in this many lines of this width, and how many are left out (shown as "+2"), so
    // nothing is cut in the middle.
    private fun fitItems(m: Meas, items: List<String>, sp: Float, serif: Boolean, width: Float, lines: Int): Pair<String, Int> {
        val budget = width * (0.94f * lines - 0.15f * (lines - 1))
        var s = ""
        for ((j, it) in items.withIndex()) {
            val next = if (s.isEmpty()) it else "$s · $it"
            val rest = items.size - j - 1
            if (s.isNotEmpty() && m.w(next + (if (rest > 0) " · " + cnt(rest) else ""), sp, serif) > budget) {
                // (only the first item can be too long for its count beside it)
                return Pair(s, if (m.w(s + " · " + cnt(items.size - j), sp, serif) <= budget) items.size - j else 0)
            }
            s = next
        }
        return Pair(s, 0)
    }

    fun calendar(c: Context, w: Float, h: Float): RemoteViews {
        val v = base(c, "לוח", Store.SITE + "#calendar", 12)
        val (d, i0) = today(c, v) ?: return v
        val m = Meas(c)
        val all = days(d)
        val hd = header(v, m, w, h, "לוח", all[i0].optString("he"), all[i0].optString("date"))
        val avail = h - hd - 4f - 6f
        val red = c.getColor(R.color.red)
        // the days with something on them (and today, always): chagim, times, your events and to-dos
        val list = mutableListOf<CalDay>()
        for (k in i0 until all.size) {
            val day = all[k]
            val (chips, isRed) = pairs(day.optJSONArray("chips"))
            val more = mutableListOf<String>()
            val times = day.optJSONArray("times") ?: JSONArray()
            for (j in 0 until times.length()) {
                val t = times.optJSONArray(j) ?: continue
                more.add(iso(t.optString(0) + " " + t.optString(1)))
            }
            val mine = day.optJSONArray("mine") ?: JSONArray()
            for (j in 0 until mine.length()) {
                val t = mine.optJSONArray(j) ?: continue
                more.add(iso((if (t.optString(0).isNotEmpty()) t.optString(0) + " " else "") + t.optString(1)))
            }
            if (chips.isEmpty() && more.isEmpty() && k != i0) continue
            list.add(CalDay(k, chips, isRed, more))
        }
        val levels = listOf(Lc(10f, 20f, 14f, 12f, 2, 4f, false), Lc(9f, 16f, 13f, 11f, 1, 3f, false), Lc(0f, 13f, 12f, 0f, 0, 2f, true))
        @Suppress("UNUSED_PARAMETER") fun textW(l: Lc) = w - 20f - 12f - 42f - 8f  // the date column is 42dp wide
        fun oneLineSize(t1: String, l: Lc) = m.fit(t1, l.l1, l.l1 * 0.9f, true, textW(l))
        fun head(x: CalDay) = if (x.chips.isNotEmpty()) x.chips else listOf(all[x.k].optString("hdm"))
        // the row's two lines (one line: the chagim, then the rest after them, smaller)
        fun lines(x: CalDay, l: Lc): Pair<String, String> {
            if (l.oneLine) {
                val (h1, hidden) = fitItems(m, head(x), l.l1 * 0.9f, true, textW(l), 1)
                if (hidden > 0 || x.more.isEmpty()) return Pair(withCount(Pair(h1, hidden + x.more.size)), "")
                val room = textW(l) - m.w("$h1 · ", oneLineSize(h1, l), true)
                return Pair(h1, if (room < 40f) cnt(x.more.size) else withCount(fitItems(m, x.more, oneLineSize(h1, l) * 0.8f, false, room, 1)))
            }
            val t1 = withCount(fitItems(m, head(x), l.l1 * 0.85f, true, textW(l), 1))
            val t2 = if (x.more.isEmpty()) (if (x.chips.isNotEmpty()) all[x.k].optString("hdm") else "")
                else withCount(fitItems(m, x.more, if (l.l2max == 1) l.l2 * 0.9f else l.l2, false, textW(l), l.l2max))
            return Pair(t1, t2)
        }
        fun rowH(x: CalDay, l: Lc): Float {
            if (l.oneLine) return 2 * l.pad + maxOf(m.lineH(l.dn, true), m.lineH(l.l1, true)) + 1f
            val t2 = lines(x, l).second
            val n2 = m.lines(t2, l.l2, false, textW(l), l.l2max)
            return 2 * l.pad + maxOf(m.lineH(l.wd, false) + m.lineH(l.dn, true), m.lineH(l.l1, true) + n2 * m.lineH(l.l2, false)) + 1f
        }
        fun fits(l: Lc): Int {
            var s = 0f
            var n = 0
            for (x in list) {
                s += rowH(x, l)
                if (s > avail) break
                n++
            }
            return n
        }
        // the largest type that still shows a good few days
        val l = levels.firstOrNull { fits(it) >= minOf(list.size, if (it.l2max == 2) 5 else 4) } ?: levels.last()
        val shown = maxOf(1, fits(l))
        var used = 0f
        for (x in list.take(shown)) {
            val day = all[x.k]
            val r = RemoteViews(c.packageName, if (x.k == i0) R.layout.row_c_today else R.layout.row_c)
            r.setViewPadding(R.id.row, m.px(4f), m.px(l.pad), m.px(8f), m.px(l.pad))
            r.setTextViewText(R.id.dn, day.optInt("dn").toString())
            r.setTextViewTextSize(R.id.dn, SP, l.dn)
            val (t1, t2) = lines(x, l)
            if (l.oneLine) {
                r.setViewVisibility(R.id.wd, View.GONE)
                r.setViewVisibility(R.id.b, View.GONE)
                // the chagim (red on a chag or fast), then the times and your events smaller and gray, on one line
                val s1 = oneLineSize(t1, l)
                val sp = SpannableStringBuilder(t1)
                if (x.red) sp.setSpan(ForegroundColorSpan(red), 0, sp.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
                if (t2.isNotEmpty()) {
                    val at = sp.length
                    sp.append(" · ").append(t2)
                    sp.setSpan(ForegroundColorSpan(c.getColor(R.color.mute)), at, sp.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
                    sp.setSpan(RelativeSizeSpan(0.8f), at, sp.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
                    sp.setSpan(TypefaceSpan("sans-serif"), at, sp.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
                }
                r.setTextViewText(R.id.a, sp)
                r.setTextViewTextSize(R.id.a, SP, s1)
            } else {
                r.setTextViewText(R.id.wd, if (x.k == i0) "Today" else day.optString("wd"))
                r.setTextViewTextSize(R.id.wd, SP, l.wd)
                r.setTextViewText(R.id.a, t1)
                r.setTextViewTextSize(R.id.a, SP, m.fit(t1, l.l1, l.l1 * 0.85f, true, textW(l)))
                if (t2.isEmpty()) {
                    r.setViewVisibility(R.id.b, View.GONE)
                } else {
                    r.setTextViewText(R.id.b, t2)
                    r.setTextViewTextSize(R.id.b, SP, if (l.l2max == 1) m.fit(t2, l.l2, l.l2 * 0.9f, false, textW(l)) else l.l2)
                    r.setInt(R.id.b, "setMaxLines", l.l2max)
                }
                if (x.red) r.setTextColor(R.id.a, red)
            }
            v.addView(R.id.list, r)
            used += rowH(x, l)
        }
        if (avail - used >= footH(m)) foot(v, d.optString("place"))
        return v
    }

    /* ---------- לימוד יומי: today's learning and to-dos, as on the checklist page, ticked with a tap ---------- */

    private class Ll(val card: Boolean, val big: Boolean, val name: Float, val sub: Float, val pad: Float, val gap: Float, val minCol: Float)

    fun limud(c: Context, w: Float, h: Float): RemoteViews {
        val v = base(c, "לימוד יומי", Store.SITE + "#daily", 13)
        val (d, i0) = today(c, v) ?: return v
        val m = Meas(c)
        val day = days(d)[i0]
        val iso = day.optString("iso")
        val items = day.optJSONArray("limud") ?: JSONArray()
        val n = items.length()
        var done = 0
        for (j in 0 until n) if (Store.ticked(c, iso, items.optJSONArray(j)?.optString(0) ?: "")) done++
        val hd = header(v, m, w, h, "לימוד יומי", (if (done == n && n > 0) "כל הכבוד! " else "") + "$done of $n done", day.optString("hdm"))
        val avail = h - hd - 4f - 6f
        // big cards with two lines; one-line cards; plain rows; plain rows without what to learn
        val levels = listOf(Ll(true, true, 15f, 12f, 7f, 5f, 200f), Ll(true, false, 14f, 11f, 4f, 4f, 200f), Ll(false, false, 13f, 10.5f, 2f, 2f, 140f), Ll(false, false, 12f, 0f, 1f, 1f, 120f))
        fun colW(cols: Int) = (w - 20f - 8f * (cols - 1)) / cols
        // a name too long for its line, even a little smaller, takes two lines (and then nothing beside it)
        fun twoLines(l: Ll, cw: Float, j: Int): Boolean {
            val box = if (l.big) 26f else 22f
            return m.w(items.optJSONArray(j)?.optString(1) ?: "", l.name * 0.82f, true) > cw - 20f - box - 10f
        }
        fun rowH(l: Ll, cw: Float, j: Int): Float {
            val item = items.optJSONArray(j)
            val box = if (l.big) 26f else 22f
            val nameH = (if (twoLines(l, cw, j)) 2 else 1) * m.lineH(l.name, true)
            val text = if (l.big) {
                val sub = item?.optString(2) ?: ""
                nameH + (if (sub.isEmpty()) 0f else m.lines(sub, l.sub, false, cw - 20f - box - 10f, 2) * m.lineH(l.sub, false))
            } else {
                nameH
            }
            return l.gap + 2 * l.pad + maxOf(if (l.card) box else box - 4f, text) + (if (l.card) 2f else 0f)
        }
        fun tallest(l: Ll, cols: Int, count: Int): Float {
            val cw = colW(cols)
            val per = ceil(count / cols.toDouble()).toInt()
            var t = 0f
            for (col in 0 until cols) {
                var s = 0f
                for (j in col * per until minOf(count, (col + 1) * per)) s += rowH(l, cw, j)
                t = maxOf(t, s)
            }
            return t
        }
        var pick: Pair<Ll, Int>? = null
        loop@ for (l in levels) for (cols in listOf(1, 2)) {
            if ((cols == 1 || colW(2) >= l.minCol) && tallest(l, cols, n) <= avail) { pick = Pair(l, cols); break@loop }
        }
        val l = pick?.first ?: levels.last()
        val cols = pick?.second ?: (if (colW(2) >= l.minCol) 2 else 1)
        val cw = colW(cols)
        // when not all fit: as many as do, and a line saying how many more
        var shownN = n
        if (pick == null) {
            val room = avail - m.lineH(12f, false) - 6f
            shownN = n
            while (shownN > 1 && tallest(l, cols, shownN) > room) shownN--
        }
        val rows = mutableListOf<RemoteViews>()
        for (j in 0 until shownN) {
            val item = items.optJSONArray(j) ?: continue
            val k = item.optString(0)
            val on = Store.ticked(c, iso, k)
            val r = RemoteViews(c.packageName, if (l.big) (if (on) R.layout.row_l_done else R.layout.row_l) else (if (on) R.layout.row_lc_done else R.layout.row_lc))
            val name = item.optString(1)
            val sub = item.optString(2)
            val box = if (l.big) 26f else 22f
            val textW = cw - 20f - box - 10f
            if (!l.card) {
                r.setInt(R.id.row, "setBackgroundResource", 0)
                r.setViewPadding(R.id.row, m.px(4f), m.px(l.pad), m.px(4f), m.px(l.pad))
            } else if (!l.big) {
                r.setViewPadding(R.id.row, m.px(8f), m.px(l.pad), m.px(8f), m.px(l.pad))
            }
            val two = twoLines(l, cw, j)
            val ns = if (two) l.name else m.fit(name, l.name, l.name * 0.82f, true, if (l.big) textW else textW * 0.62f)
            r.setTextViewText(R.id.a, name)
            r.setTextViewTextSize(R.id.a, SP, ns)
            if (two) r.setInt(R.id.a, "setMaxLines", 2)
            val nameUsed = m.w(name, ns, true)
            if (l.sub <= 0f || sub.isEmpty() || (!l.big && (two || cw < 180f || textW - nameUsed - 8f < 50f))) {
                r.setViewVisibility(R.id.b, View.GONE)
            } else {
                r.setTextViewText(R.id.b, sub)
                r.setTextViewTextSize(R.id.b, SP, if (l.big) l.sub else m.fit(sub, l.sub, 9f, false, textW - nameUsed - 8f))
            }
            val tick = Intent(c, LimudWidget::class.java).setAction(ACTION_TICK)
                .putExtra("iso", iso).putExtra("k", k).putExtra("on", !on)
            r.setOnClickPendingIntent(R.id.row, PendingIntent.getBroadcast(c, 100 + j, tick, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            rows.add(r)
        }
        place(c, v, rows, cols)
        if (shownN < n) {
            val r = RemoteViews(c.packageName, R.layout.row_msg)
            r.setTextViewText(R.id.a, "+ ${n - shownN} more · tap to open the checklist")
            r.setTextViewTextSize(R.id.a, SP, 12f)
            r.setViewPadding(R.id.a, m.px(6f), m.px(3f), m.px(6f), 0)
            v.addView(R.id.list, r)
        } else if (avail - tallest(l, cols, n) >= footH(m)) {
            foot(v, day.optString("date") + " · tap one to tick it")
        }
        return v
    }

    /* ---------- השמש: the Today page's sun chart, with the sun where it is now ---------- */

    private const val MINUTE = 60000L
    private fun dur(ms: Long): String {
        val mm = (ms / 60000.0).roundToInt()
        return (if (mm >= 60) "${mm / 60} h " else "") + "${mm % 60} min"
    }

    // the day's sky: [midnight, next midnight, sunrise, sunset, midday, עלות 16.1°, צאת 8.5°], and the sun's height
    // every 15 minutes (tenths of a degree)
    private class Sky(day: JSONObject) {
        private val s = day.optJSONArray("sky")
        private val h = day.optJSONArray("sun")
        private fun at(i: Int): Long? = if (s == null || s.isNull(i)) null else s.optLong(i)
        val ok = s != null && h != null && h.length() == 97
        val a = at(0) ?: 0L
        val b = at(1) ?: 1L
        val sr = at(2)
        val ss = at(3)
        val noon = at(4)
        val al = at(5)
        val tz = at(6)
        val alt = FloatArray(97) { (h?.optInt(it) ?: 0) / 10f }
        fun altAt(t: Long): Float {
            val f = ((t - a).toFloat() / (b - a) * 96f).coerceIn(0f, 96f)
            val i = minOf(95, f.toInt())
            return alt[i] + (alt[i + 1] - alt[i]) * (f - i)
        }
    }

    private fun sunChart(c: Context, d: JSONObject, day: JSONObject, sky: Sky, wDp: Float, hDp: Float, now: Long): Bitmap {
        val sc = minOf(c.resources.displayMetrics.density, 2f)
        val bw = maxOf(2, (wDp * sc).toInt())
        val bh = maxOf(2, (hDp * sc).toInt())
        val bmp = Bitmap.createBitmap(bw, bh, Bitmap.Config.ARGB_8888)
        bmp.density = (sc * 160).roundToInt()
        val cv = Canvas(bmp)
        val fw = bw.toFloat()
        val fh = bh.toFloat()
        cv.clipPath(android.graphics.Path().apply { addRoundRect(RectF(0f, 0f, fw, fh), 10f * sc, 10f * sc, android.graphics.Path.Direction.CW) })
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        val mx = sky.alt.max()
        val mn = sky.alt.min()
        val foot = (if (hDp < 90f) 13f else 17f) * sc
        val top = 7f * sc
        val span = fh - foot - top
        val hi = maxOf(mx, 1f)
        val lo = minOf(mn, -1f)
        val hy = minOf(top + span * 0.78f, maxOf(top + span * 0.42f, top + span * hi / (hi - lo)))
        val su = (hy - top) / hi
        val sd = (fh - foot - hy) / -lo
        fun x(t: Long) = (t - sky.a).toFloat() / (sky.b - sky.a) * fw
        fun y(v: Float) = if (v >= 0f) hy - v * su else hy - v * sd
        fun at(base: Long?, m: Int) = base?.let { it + m * MINUTE }
        // the sky's colours through the day, as on the Today page
        var stops = listOf(sky.a to 0xFF0B1533, sky.al to 0xFF26306A, at(sky.sr, -20) to 0xFF8A6FAE, sky.sr to 0xFFF3A866, at(sky.sr, 60) to 0xFF9FD2F6,
            sky.noon to 0xFF78BDF0, at(sky.ss, -60) to 0xFF9FD2F6, sky.ss to 0xFFF08B5B, at(sky.ss, 20) to 0xFF7A5A9E, sky.tz to 0xFF26306A, sky.b to 0xFF0B1533)
            .mapNotNull { (t, col) -> if (t != null && t >= sky.a && t <= sky.b) t to col.toInt() else null }.sortedBy { it.first }
        if (sky.sr == null) {
            val col = (if (mx > 0f) 0xFF78BDF0 else 0xFF0B1533).toInt()
            stops = listOf(sky.a to col, sky.b to col)
        }
        p.shader = LinearGradient(0f, 0f, fw, 0f, stops.map { it.second }.toIntArray(),
            stops.map { (it.first - sky.a).toFloat() / (sky.b - sky.a) }.toFloatArray(), Shader.TileMode.CLAMP)
        cv.drawRect(0f, 0f, fw, fh, p)
        p.shader = null
        p.color = Color.argb(148, 6, 10, 26)
        cv.drawRect(0f, hy, fw, fh, p)
        p.color = Color.argb(153, 255, 255, 255)
        cv.drawRect(0f, hy - 0.5f * sc, fw, hy + 0.5f * sc, p)
        // the sun's path: solid above the horizon, dashed below
        val path = android.graphics.Path()
        for (i in 0..96) {
            val px = i / 96f * fw
            val py = y(sky.alt[i])
            if (i == 0) path.moveTo(px, py) else path.lineTo(px, py)
        }
        p.style = Paint.Style.STROKE
        p.strokeJoin = Paint.Join.ROUND
        cv.save()
        cv.clipRect(0f, 0f, fw, hy)
        p.color = Color.WHITE
        p.strokeWidth = (if (wDp < 200f) 2f else 2.5f) * sc
        cv.drawPath(path, p)
        cv.restore()
        cv.save()
        cv.clipRect(0f, hy, fw, fh)
        p.color = Color.argb(115, 255, 255, 255)
        p.strokeWidth = (if (wDp < 200f) 1.5f else 2f) * sc
        p.pathEffect = DashPathEffect(floatArrayOf(3f * sc, 4f * sc), 0f)
        cv.drawPath(path, p)
        cv.restore()
        p.pathEffect = null
        // the zmanim: white dots, pink for the special ones
        val r = (if (wDp < 200f) 2.5f else 3.4f) * sc
        val z = day.optJSONArray("z") ?: JSONArray()
        for (k in 0 until z.length()) {
            val e = z.optJSONArray(k) ?: continue
            val t = e.optLong(3)
            if (t < sky.a || t > sky.b) continue
            p.style = Paint.Style.FILL
            p.color = if (e.optInt(4) == 1) 0xFFFFB3A8.toInt() else Color.WHITE
            cv.drawCircle(x(t), y(sky.altAt(t)), r, p)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 1.2f * sc
            p.color = Color.argb(166, 8, 12, 30)
            cv.drawCircle(x(t), y(sky.altAt(t)), r, p)
        }
        // the hours
        p.style = Paint.Style.FILL
        p.color = Color.argb(204, 255, 255, 255)
        p.textSize = (if (hDp < 90f) 8.5f else 10f) * sc
        p.textAlign = Paint.Align.CENTER
        p.typeface = Typeface.DEFAULT
        val h24 = d.optBoolean("h24", false)
        val step = if (wDp < 420f) 6 else 3
        for (hh in step until 24 step step) {
            val label = if (h24) hh.toString().padStart(2, '0') else "${if (hh % 12 == 0) 12 else hh % 12}${if (hh < 12) "am" else "pm"}"
            cv.drawText(label, x(sky.a + hh * 3600000L), fh - foot / 2f + p.textSize * 0.35f, p)
        }
        // the sun now
        if (now in sky.a..sky.b) {
            val nx = x(now)
            val v = sky.altAt(now)
            val ny = y(v)
            val up = v > -0.833f
            val rr = (if (wDp < 200f) 6f else 8.5f) * sc
            p.style = Paint.Style.STROKE
            p.color = Color.argb(217, 255, 255, 255)
            p.strokeWidth = 1.5f * sc
            p.pathEffect = DashPathEffect(floatArrayOf(4f * sc, 4f * sc), 0f)
            cv.drawLine(nx, 0f, nx, fh - foot, p)
            p.pathEffect = null
            p.style = Paint.Style.FILL
            if (up) {
                p.color = Color.argb(71, 255, 216, 107)
                cv.drawCircle(nx, ny, 2 * rr, p)
            }
            p.color = (if (up) 0xFFFFD86B else 0xFF1B2550).toInt()
            cv.drawCircle(nx, ny, rr, p)
            p.style = Paint.Style.STROKE
            p.strokeWidth = 2.2f * sc
            p.color = (if (up) 0xFFFFF6D0 else 0xFFCFD8FF).toInt()
            cv.drawCircle(nx, ny, rr, p)
        }
        return bmp
    }

    fun sun(c: Context, w: Float, h: Float): RemoteViews {
        val v = base(c, "השמש", Store.SITE + "#today", 15)
        val (d, i0) = today(c, v) ?: return v
        val m = Meas(c)
        val all = days(d)
        val day = all[i0]
        val now = System.currentTimeMillis()
        val hd = header(v, m, w, h, "השמש", day.optString("date"), day.optString("hdm"))
        val sky = Sky(day)
        if (!sky.ok) { message(c, v, "Open the זמנים app on this phone once: it then saves the sun chart for this widget"); return v }
        val ink = c.getColor(R.color.ink)
        val mute = c.getColor(R.color.mute)
        val blue = c.getColor(R.color.blue)
        val red = c.getColor(R.color.red)
        // what the Today page writes under the chart
        val alt = sky.altAt(now)
        val sr = sky.sr
        val ss = sky.ss
        val phase = hb(when {
            sr != null && ss != null && now >= sr && now < ss -> "שעה זמנית ${((now - sr) / ((ss - sr) / 12.0)).toInt() + 1} of 12 (גר״א)"
            sky.al != null && sr != null && now >= sky.al && now < sr -> "Between עלות השחר and הנץ החמה"
            sky.tz != null && ss != null && now >= ss && now < sky.tz -> "Between שקיעה and צאת הכוכבים"
            else -> "Night"
        })
        val z = day.optJSONArray("z") ?: JSONArray()
        val first = (0 until z.length()).mapNotNull { z.optJSONArray(it) }.firstOrNull { it.optLong(3) > now }
        val tomorrow = first == null && i0 + 1 < all.size   // after the last זמן of the day: tomorrow's first
        val next: JSONArray? = first ?: if (tomorrow) all[i0 + 1].optJSONArray("z")?.optJSONArray(0) else null
        val zone = try { ZoneId.of(d.optString("tz", "UTC")) } catch (e: Exception) { ZoneId.systemDefault() }
        val time = Instant.ofEpochMilli(now).atZone(zone)
            .format(DateTimeFormatter.ofPattern(if (d.optBoolean("h24", false)) "H:mm" else "h:mm a", Locale.ENGLISH)).lowercase()
        val sunLine = "Sun " + String.format(Locale.ENGLISH, "%.1f", abs(alt)) + "° " + (if (alt >= 0f) "above" else "below") + " the horizon"
        val skyT = day.optJSONArray("skyT")
        val dayLine = listOf("הנץ", "חצות", "שקיעה").mapIndexedNotNull { j, n -> skyT?.optString(j)?.takeIf { it.isNotEmpty() }?.let { "$n $it" } }.joinToString(" · ")
        val light = if (sr != null && ss != null) dur(ss - sr) + " of daylight" else ""
        fun nextText(full: Boolean, twoLines: Boolean): CharSequence {
            val sp = SpannableStringBuilder("\u200E")
            val nx = next ?: return sp
            if (full) styled(sp, "Next ", mute)
            styled(sp, "\u2068" + nx.optString(0).split(" · ")[0] + "\u2069", if (nx.optInt(4) == 1) red else ink, bold = true)
            styled(sp, "  " + nx.optString(2), blue, bold = true)
            if (full) styled(sp, (if (twoLines) "\n" else " · ") + (if (tomorrow) "tomorrow" else "in " + dur(nx.optLong(3) - now)), mute)
            return sp
        }
        val avail = h - hd - 4f - 8f
        val cw = w - 20f
        val wide = w >= 250f && (h < 200f || w >= 450f)
        val row = RemoteViews(c.packageName, if (wide) R.layout.row_sun_side else R.layout.row_sun)
        val chartW: Float
        val chartH: Float
        if (wide) {
            val side = if (w >= 450f) 210f else 132f
            chartW = cw - side - 10f
            chartH = avail
            val big = if (w >= 450f) 24f else 20f
            row.setTextViewText(R.id.s1, styled(SpannableStringBuilder(time + "  "), "Now", blue, 0.5f, sans = true))
            row.setTextViewTextSize(R.id.s1, SP, big)
            row.setTextViewText(R.id.s2, SpannableStringBuilder(hb(sunLine)).append(" · ").append(phase))
            row.setTextViewTextSize(R.id.s2, SP, 11.5f)
            row.setInt(R.id.s2, "setMaxLines", if (w >= 450f) 3 else 2)
            row.setTextViewText(R.id.s3, nextText(true, true))
            row.setTextViewTextSize(R.id.s3, SP, 12f)
            val used = m.lineH(big, true) + 2f + 2 * m.lineH(11.5f, false) + 4f + 2 * m.lineH(12f, false)
            if (avail - used >= 2 * m.lineH(12f, false) + 8f) {
                row.setTextViewText(R.id.s4, dayLine)
                row.setTextViewTextSize(R.id.s4, SP, m.fit(dayLine, 13f, 10f, true, side))
                row.setTextViewText(R.id.s5, light)
            } else {
                row.setViewVisibility(R.id.s4, View.GONE)
                row.setViewVisibility(R.id.s5, View.GONE)
            }
        } else {
            chartW = cw
            val compact = avail < 175f
            if (compact) {
                row.setTextViewText(R.id.s1, styled(SpannableStringBuilder(time + "  "), "${abs(alt).roundToInt()}° ${if (alt >= 0f) "up" else "down"}", mute, 0.6f, sans = true))
                row.setTextViewTextSize(R.id.s1, SP, 15f)
                row.setViewVisibility(R.id.s2, View.GONE)
                row.setTextViewText(R.id.s3, nextText(false, false))
                row.setTextViewTextSize(R.id.s3, SP, 12f)
                row.setInt(R.id.s3, "setMaxLines", 1)
                row.setViewVisibility(R.id.s4, View.GONE)
                row.setViewVisibility(R.id.s5, View.GONE)
                chartH = avail - (6f + m.lineH(15f, true) + 4f + m.lineH(12f, false)) - 2f
            } else {
                row.setTextViewText(R.id.s1, styled(SpannableStringBuilder(time + "  "), "Now", blue, 0.5f, sans = true))
                val line2 = SpannableStringBuilder(hb(sunLine)).append(" · ").append(phase)
                row.setTextViewText(R.id.s2, line2)
                row.setTextViewText(R.id.s3, nextText(true, false))
                row.setTextViewText(R.id.s4, dayLine)
                row.setTextViewText(R.id.s5, light)
                val n2 = m.lines(line2.toString(), 12f, false, cw, 2)
                val n3 = m.lines(nextText(true, false).toString(), 13f, false, cw, 2)
                var textH = 6f + m.lineH(22f, true) + 2f + n2 * m.lineH(12f, false) + 4f + n3 * m.lineH(13f, false)
                val extra = 4f + m.lineH(13f, true) + 2f + m.lineH(11f, false)
                if (avail - textH - extra >= 90f) textH += extra else {
                    row.setViewVisibility(R.id.s4, View.GONE)
                    row.setViewVisibility(R.id.s5, View.GONE)
                }
                chartH = avail - textH - 2f
            }
        }
        row.setImageViewBitmap(R.id.img, sunChart(c, d, day, sky, chartW, maxOf(50f, chartH), now))
        v.addView(R.id.list, row)
        return v
    }
}
