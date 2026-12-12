package io.github.rafidavidneville.zmanimwidgets

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.graphics.Typeface
import android.os.Bundle
import android.text.InputType
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import java.io.IOException
import kotlin.concurrent.thread

/** Sign in once with the זמנים account, see how fresh the widgets' data is, and add the widgets. */
class MainActivity : Activity() {
    private lateinit var box: LinearLayout
    private var status: TextView? = null
    private var busy = false

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        show(null)
        if (Store.stale(this)) work("Updating…") { Store.refresh(this); "Up to date." }
    }

    private fun dp(n: Int) = (n * resources.displayMetrics.density).toInt()

    private fun label(t: CharSequence, size: Float = 16f, strong: Boolean = false, color: Int = 0): TextView {
        val v = TextView(this)
        v.text = t
        v.textSize = size
        v.setTextColor(if (color != 0) color else getColor(R.color.ink))
        if (strong) v.setTypeface(v.typeface, Typeface.BOLD)
        v.setPadding(0, dp(6), 0, dp(6))
        box.addView(v)
        return v
    }

    private fun button(t: String, f: () -> Unit): Button {
        val b = Button(this)
        b.text = t
        b.isAllCaps = false
        b.setOnClickListener { f() }
        box.addView(b)
        return b
    }

    private fun nice(e: Throwable): String {
        val m = e.message ?: ""
        return when {
            m.contains("INVALID_LOGIN_CREDENTIALS") || m.contains("INVALID_PASSWORD") || m.contains("EMAIL_NOT_FOUND") -> "That email and password don’t match."
            m.contains("INVALID_EMAIL") -> "That doesn’t look like an email address."
            m.contains("TOO_MANY") -> "Too many tries. Wait a few minutes and try again."
            m.contains("TOKEN_EXPIRED") || m.contains("INVALID_REFRESH_TOKEN") || m.contains("USER_NOT_FOUND") -> "Your sign-in has expired. Sign out, then sign in again."
            e is Store.ApiError && e.code == 403 -> "The account’s database refused the request."
            e is IOException -> "No connection. Try again when you’re online."
            else -> "Something went wrong: $m"
        }
    }

    private fun say(msg: String) {
        val s = status ?: return
        s.text = msg
        s.visibility = View.VISIBLE
    }

    // run f away from the screen, then show what it said
    private fun work(msg: String, f: () -> String) {
        if (busy) return
        busy = true
        say(msg)
        thread {
            val out = try {
                f()
            } catch (e: Exception) {
                nice(e)
            }
            runOnUiThread {
                busy = false
                Widgets.updateAll(this)
                show(out)
            }
        }
    }

    private fun ago(t: Long): String {
        val m = (System.currentTimeMillis() - t) / 60000
        return when {
            t == 0L -> "never"
            m < 1 -> "just now"
            m < 60 -> "$m min ago"
            m < 48 * 60 -> "${m / 60} h ago"
            else -> "${m / 1440} days ago"
        }
    }

    private fun show(msg: String?) {
        val sv = ScrollView(this)
        sv.setBackgroundColor(getColor(R.color.bg))
        val page = LinearLayout(this)
        page.orientation = LinearLayout.VERTICAL
        // the site's header: תכלת, with its name in Frank Ruhl Libre
        val head = TextView(this)
        head.text = "זמנים · widgets"
        head.textSize = 26f
        head.setTextColor(0xFFFFFFFF.toInt())
        head.typeface = resources.getFont(R.font.frank_bold)
        head.setBackgroundColor(getColor(R.color.field))
        head.setPadding(dp(22), dp(40), dp(22), dp(14))
        page.addView(head)
        box = LinearLayout(this)
        box.orientation = LinearLayout.VERTICAL
        box.setPadding(dp(22), dp(16), dp(22), dp(36))
        page.addView(box)
        sv.addView(page)
        setContentView(sv)
        if (!Store.signedIn(this)) {
            label("Sign in with the account you use on the זמנים site (the same one as the Tanach Reader and the Verb Atlas). The widgets show what the זמנים app keeps in that account.")
            val em = EditText(this)
            em.hint = "Email"
            em.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS
            box.addView(em)
            val pw = EditText(this)
            pw.hint = "Password"
            pw.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            box.addView(pw)
            button("Sign in") {
                val e = em.text.toString().trim()
                val p = pw.text.toString()
                if (e.isEmpty() || p.isEmpty()) {
                    say("Enter your email and password.")
                } else {
                    work("Signing in…") {
                        Store.signIn(this, e, p)
                        Store.refresh(this)
                        if (Store.data(this) == null) "Signed in." else "Signed in. Now add the widgets below."
                    }
                }
            }
        } else {
            label("Signed in as " + Store.email(this), 15f, true)
            val d = Store.data(this)
            val days = d?.optJSONArray("days")
            if (d == null || days == null || days.length() == 0) {
                label("Nothing for the widgets in your account yet. Open the זמנים app on this phone (signed in with this account) — it saves what the widgets show — then tap Refresh.")
            } else {
                val first = days.optJSONObject(0)
                val last = days.optJSONObject(days.length() - 1)
                label("The widgets have " + days.length() + " days, " + (first?.optString("date") ?: "") + " to " + (last?.optString("date") ?: "") +
                    ", for " + d.optString("place") + ". Read from your account " + ago(Store.lastRefresh(this)) + ".", 14f)
                label("The זמנים app updates this whenever you open it on this phone. Your zmanim follow the app’s location and choices.", 13f, color = getColor(R.color.mute))
            }
            button("Refresh") { work("Updating…") { Store.refresh(this); "Up to date." } }
            label("Add a widget", 18f, true)
            val m = AppWidgetManager.getInstance(this)
            val widgets = listOf(
                Pair("זמנים: every zman of the day", ZmanimWidget::class.java),
                Pair("שבת: this week’s Shabbat times", CalendarWidget::class.java),
                Pair("חודש: the month", MonthWidget::class.java),
                Pair("לימוד יומי: the checklist", LimudWidget::class.java),
                Pair("השמש: the sun chart (tap it)", SunWidget::class.java))
            if (m.isRequestPinAppWidgetSupported) {
                for ((name, cls) in widgets) button("Add $name") { m.requestPinAppWidget(ComponentName(this, cls), null, null) }
            }
            label("Or long-press an empty part of your home screen, tap Widgets, and find “Zmanim widgets”. Tap a widget to open the זמנים app; tap an item of לימוד יומי to tick it.", 13f, color = getColor(R.color.mute))
            button("Open the זמנים app") { startActivity(Widgets.openIntent(this, Store.SITE + "#today")) }
            button("Sign out") {
                Store.signOut(this)
                Widgets.updateAll(this)
                show(null)
            }
        }
        status = label(msg ?: "", 14f, color = getColor(R.color.blue))
        if (msg.isNullOrEmpty()) status?.visibility = View.GONE
    }
}
