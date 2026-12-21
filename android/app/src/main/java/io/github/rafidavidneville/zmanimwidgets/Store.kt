package io.github.rafidavidneville.zmanimwidgets

import android.content.Context
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/**
 * The account shared by the Tanach Reader, the Verb Atlas and the זמנים site (Firebase project
 * accounts-for-ai-websites), reached over its REST API.
 *
 * The widgets don't work anything out themselves. The זמנים web app saves what they show for the next 30 days,
 * for this phone's place, whenever something in it changes on any device (this phone, an iPad, a computer), in the
 * account at users/<uid>/zmanim/widget, as
 * { json: "{ data, t }" }. The widgets read that, and the checklist's ticks (users/<uid>/zmanim/ticks), which
 * the לימוד יומי widget can also change. If the database rules only open the Tanach Reader's collection, the
 * same documents are at users/<uid>/tanach/zmanim-<name>. Both places are always read and put together (the app
 * writes to both where it can), and a tick is written to each place that has the ticks: a device that once picked
 * the second place no longer misses ticks kept in the first, or the other way round.
 */
object Store {
    const val KEY = "AIzaSyD45BCoobOYMp7_lvHB3DSCWC0ZDpcusXc"
    const val PROJECT = "accounts-for-ai-websites"
    const val SITE = "https://rafidavidneville-code.github.io/zmanim/"
    private const val DOCS = "https://firestore.googleapis.com/v1/projects/$PROJECT/databases/(default)/documents"

    class ApiError(val code: Int, message: String) : Exception(message)

    fun prefs(c: Context) = c.getSharedPreferences("zmanim", Context.MODE_PRIVATE)

    private fun call(method: String, url: String, body: String? = null, type: String = "application/json", token: String? = null): String {
        val conn = URL(url).openConnection() as HttpURLConnection
        try {
            conn.requestMethod = method
            conn.connectTimeout = 15000
            conn.readTimeout = 15000
            if (token != null) conn.setRequestProperty("Authorization", "Bearer $token")
            if (body != null) {
                conn.doOutput = true
                conn.setRequestProperty("Content-Type", type)
                conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() } ?: ""
            if (code !in 200..299) {
                val msg = try {
                    JSONObject(text).getJSONObject("error").optString("message", "HTTP $code")
                } catch (e: Exception) {
                    "HTTP $code"
                }
                throw ApiError(code, msg)
            }
            return text
        } finally {
            conn.disconnect()
        }
    }

    /* ---------- signing in ---------- */

    fun signedIn(c: Context) = prefs(c).getString("refresh", null) != null
    fun email(c: Context) = prefs(c).getString("email", "") ?: ""

    fun signIn(c: Context, email: String, password: String) {
        val body = JSONObject().put("email", email).put("password", password).put("returnSecureToken", true).toString()
        val j = JSONObject(call("POST", "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=$KEY", body))
        prefs(c).edit().clear()
            .putString("uid", j.getString("localId"))
            .putString("email", j.optString("email", email))
            .putString("refresh", j.getString("refreshToken"))
            .putString("idToken", j.getString("idToken"))
            .putLong("exp", System.currentTimeMillis() + j.optString("expiresIn", "3600").toLong() * 1000)
            .apply()
    }

    fun signOut(c: Context) {
        prefs(c).edit().clear().apply()
    }

    @Synchronized
    private fun token(c: Context): String {
        val p = prefs(c)
        val t = p.getString("idToken", null)
        if (t != null && p.getLong("exp", 0) > System.currentTimeMillis() + 60000) return t
        val rt = p.getString("refresh", null) ?: throw ApiError(401, "Not signed in")
        val j = JSONObject(call("POST", "https://securetoken.googleapis.com/v1/token?key=$KEY",
            "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(rt, "UTF-8"), "application/x-www-form-urlencoded"))
        val id = j.getString("id_token")
        p.edit()
            .putString("idToken", id)
            .putString("refresh", j.optString("refresh_token", rt))
            .putLong("exp", System.currentTimeMillis() + j.optString("expires_in", "3600").toLong() * 1000)
            .apply()
        return id
    }

    /* ---------- the documents ---------- */

    private val PLACES = listOf("zmanim", "tanach")
    private fun placePath(c: Context, pl: String, name: String): String {
        val uid = prefs(c).getString("uid", "") ?: ""
        return if (pl == "tanach") "users/$uid/tanach/zmanim-$name" else "users/$uid/zmanim/$name"
    }

    // One place's copy of a document: the GET's answer; null if it isn't there; a missing key if the rules don't allow
    // that place. (mask: ask only for these fields.)
    private fun getPlaces(c: Context, name: String, mask: String? = null): Map<String, JSONObject?> {
        val out = LinkedHashMap<String, JSONObject?>()
        for (pl in PLACES) {
            try {
                out[pl] = JSONObject(call("GET", "$DOCS/" + placePath(c, pl, name) + (if (mask != null) "?mask.fieldPaths=$mask" else ""), token = token(c)))
            } catch (e: ApiError) {
                if (e.code == 404) out[pl] = null else if (e.code != 403) throw e
            }
        }
        if (out.isEmpty()) throw ApiError(403, "The account's rules don't allow these documents")
        return out
    }
    private fun jsonOf(r: JSONObject?): JSONObject? = try {
        r?.optJSONObject("fields")?.optJSONObject("json")?.optString("stringValue")?.let { JSONObject(it) }
    } catch (e: Exception) { null }

    private fun mergeTicks(a: JSONObject, b: JSONObject?) {
        if (b == null) return
        for (iso in b.keys()) {
            val bd = b.optJSONObject(iso) ?: continue
            val ad = a.optJSONObject(iso) ?: JSONObject().also { a.put(iso, it) }
            for (k in bd.keys()) {
                val y = bd.optJSONArray(k) ?: continue
                val x = ad.optJSONArray(k)
                if (x == null || y.optLong(1) > x.optLong(1)) ad.put(k, y)
            }
        }
    }

    // A document from both places, put together, as its JSON string (null if neither has it): the ticks joined,
    // anything else the newer copy. For the widgets' document it also notes when each copy last changed.
    private fun getJsonDoc(c: Context, name: String): String? {
        val got = getPlaces(c, name)
        if (name == "widget") prefs(c).edit().putString("wUpd", got.values.joinToString("|") { it?.optString("updateTime") ?: "" }).apply()
        val docs = got.values.mapNotNull { jsonOf(it) }
        if (docs.isEmpty()) return null
        if (name == "ticks") {
            val data = JSONObject()
            for (d in docs) mergeTicks(data, d.optJSONObject("data"))
            return JSONObject().put("data", data).put("t", docs.maxOf { it.optLong("t") }).toString()
        }
        return docs.maxByOrNull { it.optLong("t") }.toString()
    }

    /** Has the widgets' document changed since it was read? Asks only for the time each copy last changed (a few
     *  hundred bytes, not the document), every minute while the phone is in use: the app on any device — this phone,
     *  the iPad, a computer — saves a new copy as soon as an event, a to-do or a setting changes. */
    fun widgetChanged(c: Context): Boolean {
        if (!signedIn(c)) return false
        return try {
            val u = getPlaces(c, "widget", "t").values.joinToString("|") { it?.optString("updateTime") ?: "" }
            u != prefs(c).getString("wUpd", "")
        } catch (e: Exception) {
            false
        }
    }

    /** Reads the widgets' data and the ticks from the account. Throws if it couldn't. */
    @Synchronized
    fun refresh(c: Context) {
        if (!signedIn(c)) throw ApiError(401, "Not signed in")
        val w = getJsonDoc(c, "widget")
        val ed = prefs(c).edit().putLong("at", System.currentTimeMillis())
        if (w != null) ed.putString("widget", w)
        ed.apply()
        refreshTicks(c)
        checkUpdate(c)
    }

    /** Reads only the ticks (a small document): every minute while the phone is in use, so a tick made in the app or on
     *  the iPad shows here within a minute or two. A tick made here that the account hasn't got yet (made offline) is
     *  kept, and sent again. Returns whether the ticks here changed. */
    @Synchronized
    fun refreshTicks(c: Context): Boolean {
        if (!signedIn(c)) return false
        val remote = getJsonDoc(c, "ticks") ?: return false
        val theirs = try { JSONObject(remote) } catch (e: Exception) { return false }
        val before = prefs(c).getString("ticks", null)
        val out = JSONObject(theirs.toString())
        val od = out.optJSONObject("data") ?: JSONObject().also { out.put("data", it) }
        val unsent = mutableListOf<Pair<String, String>>()
        val md = ticks(c).optJSONObject("data")
        if (md != null) for (iso in md.keys()) {
            val day = md.optJSONObject(iso) ?: continue
            for (k in day.keys()) {
                val a = day.optJSONArray(k) ?: continue
                val d2 = od.optJSONObject(iso) ?: JSONObject().also { od.put(iso, it) }
                val b = d2.optJSONArray(k)
                if (b == null || a.optLong(1) > b.optLong(1)) { d2.put(k, a); unsent.add(Pair(iso, k)) }
            }
        }
        prefs(c).edit().putString("ticks", out.toString()).putLong("ticksAt", System.currentTimeMillis()).apply()
        for ((iso, k) in unsent) try { pushTick(c, iso, k) } catch (e: Exception) { /* next time */ }
        return before == null || JSONObject(before).optJSONObject("data")?.toString() != od.toString()
    }

    // A newer build of this app on GitHub? (checked every 3 hours; Android lets an app only offer an update, which you
    // then install with a tap)
    const val APK = "https://github.com/rafidavidneville-code/zmanim/releases/latest/download/zmanim-widgets.apk"
    fun checkUpdate(c: Context) {
        val p = prefs(c)
        if (System.currentTimeMillis() - p.getLong("updAt", 0) < 3 * 3600 * 1000L) return
        p.edit().putLong("updAt", System.currentTimeMillis()).apply()
        try {
            val tag = JSONObject(call("GET", "https://api.github.com/repos/rafidavidneville-code/zmanim/releases/latest")).optString("tag_name")
            val n = tag.removePrefix("widgets-").toIntOrNull() ?: return
            p.edit().putInt("latest", n).apply()
        } catch (e: Exception) {
            // try again later
        }
    }
    fun updateReady(c: Context): Boolean {
        val mine = try {
            val info = c.packageManager.getPackageInfo(c.packageName, 0)
            @Suppress("DEPRECATION")
            if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else info.versionCode.toLong()
        } catch (e: Exception) { return false }
        return prefs(c).getInt("latest", 0) > mine
    }

    fun lastRefresh(c: Context) = prefs(c).getLong("at", 0)
    fun stale(c: Context) = signedIn(c) && System.currentTimeMillis() - lastRefresh(c) > 10 * 60 * 1000

    /** What the widgets show: { v, tz, place, h24, israel, days: [ { iso, date, he, chips, times, z, mine, limud } ] } */
    fun data(c: Context): JSONObject? {
        val s = prefs(c).getString("widget", null) ?: return null
        return try {
            JSONObject(s).optJSONObject("data")
        } catch (e: Exception) {
            null
        }
    }

    /* ---------- the checklist's ticks: { data: { "2026-12-11": { aliyah: [1, time] } }, t } ---------- */

    private fun ticks(c: Context): JSONObject = try {
        JSONObject(prefs(c).getString("ticks", null) ?: "{}")
    } catch (e: Exception) {
        JSONObject()
    }

    /** Was k ticked on some day from `from` up to (not including) `before`? */
    fun tickedBetween(c: Context, k: String, from: String, before: String): Boolean {
        val d = ticks(c).optJSONObject("data") ?: return false
        for (iso in d.keys()) if (iso >= from && iso < before && (d.optJSONObject(iso)?.optJSONArray(k)?.optInt(0) ?: 0) == 1) return true
        return false
    }

    fun ticked(c: Context, iso: String, k: String): Boolean {
        val a = ticks(c).optJSONObject("data")?.optJSONObject(iso)?.optJSONArray(k) ?: return false
        return a.optInt(0) == 1
    }

    fun setTickLocal(c: Context, iso: String, k: String, on: Boolean) {
        val t = ticks(c)
        val data = t.optJSONObject("data") ?: JSONObject().also { t.put("data", it) }
        val day = data.optJSONObject(iso) ?: JSONObject().also { data.put(iso, it) }
        val now = System.currentTimeMillis()
        day.put(k, JSONArray().put(if (on) 1 else 0).put(now))
        t.put("t", now)
        prefs(c).edit().putString("ticks", t.toString()).apply()
    }

    /** Sends one tick to the account: the account's ticks as they are now (both places put together), with this one
     *  changed — to the place the app prefers (the first allowed), and to the other place too if it has the ticks. */
    @Synchronized
    fun pushTick(c: Context, iso: String, k: String) {
        val mine = ticks(c).optJSONObject("data")?.optJSONObject(iso)?.optJSONArray(k) ?: return
        val got = getPlaces(c, "ticks")
        val data = JSONObject()
        for (r in got.values) mergeTicks(data, jsonOf(r)?.optJSONObject("data"))
        val t = JSONObject().put("data", data).put("t", got.values.maxOf { jsonOf(it)?.optLong("t") ?: 0L })
        val day = data.optJSONObject(iso) ?: JSONObject().also { data.put(iso, it) }
        val theirs = day.optJSONArray(k)
        if (theirs == null || theirs.optLong(1) <= mine.optLong(1)) {
            day.put(k, mine)
            t.put("t", System.currentTimeMillis())
            val fields = JSONObject().put("json", JSONObject().put("stringValue", t.toString()))
            val writes = JSONArray()
            got.entries.forEachIndexed { i, (pl, r) ->
                if (i == 0 || r != null) writes.put(JSONObject()
                    .put("update", JSONObject().put("name", "projects/$PROJECT/databases/(default)/documents/" + placePath(c, pl, "ticks")).put("fields", fields))
                    .put("updateMask", JSONObject().put("fieldPaths", JSONArray().put("json"))))
            }
            call("POST", "$DOCS:commit", JSONObject().put("writes", writes).toString(), token = token(c))
        }
        prefs(c).edit().putString("ticks", t.toString()).apply()
    }
}
