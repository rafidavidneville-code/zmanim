package io.github.rafidavidneville.zmanimwidgets

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.view.View
import android.widget.FrameLayout
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File
import java.io.FileOutputStream

@RunWith(AndroidJUnit4::class)
class ShotTest {
    @Test fun shots() {
        val ins = InstrumentationRegistry.getInstrumentation()
        val c = ins.targetContext
        val dir = File(c.getExternalFilesDir(null), "shots").also { it.mkdirs() }
        for (k in listOf("two", "one", "long")) {
            val js = ins.context.assets.open("a_$k.json").readBytes().toString(Charsets.UTF_8)
            Store.prefs(c).edit().putString("refresh", "x").putString("widget", js).commit()
            for ((w, h) in listOf(Pair(150f, 150f), Pair(172f, 190f), Pair(180f, 120f), Pair(250f, 180f), Pair(330f, 180f), Pair(330f, 220f), Pair(380f, 250f))) {
                val rv = Widgets.shabbat(c, w, h)
                ins.runOnMainSync {
                    val dm = c.resources.displayMetrics.density
                    val view = rv.apply(c, FrameLayout(c))
                    val pw = (w * dm).toInt(); val ph = (h * dm).toInt()
                    view.measure(View.MeasureSpec.makeMeasureSpec(pw, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(ph, View.MeasureSpec.EXACTLY))
                    view.layout(0, 0, pw, ph)
                    val b = Bitmap.createBitmap(pw, ph, Bitmap.Config.ARGB_8888); val cv = Canvas(b); cv.drawColor(Color.LTGRAY); view.draw(cv)
                    FileOutputStream(File(dir, "${k}_${w.toInt()}x${h.toInt()}.png")).use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
                }
            }
        }
    }
}
