package de.kakeibo.kompass;

import android.app.Activity;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.widget.FrameLayout;
import android.view.Window;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.util.Arrays;

/** Kakeibo-Kompass: the offline HTML app in a WebView, plus a small bridge for backups and the back key. */
public class Main extends Activity {
    private WebView web;
    private PlusView plus;

    /** The green "+" circle of the action bar, drawn natively so it is sharp at the screen's full resolution. */
    static class PlusView extends View {
        private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG), line = new Paint(Paint.ANTI_ALIAS_FLAG);
        private boolean down;
        PlusView(Context c) { super(c); fill.setStyle(Paint.Style.FILL); line.setColor(Color.WHITE); line.setStyle(Paint.Style.FILL); }
        @Override protected void onDraw(Canvas c) {
            float w = getWidth(), r = w / 2f;
            fill.setColor(down ? Color.rgb(0x4C, 0x80, 0x0C) : Color.rgb(0x5E, 0x9A, 0x12));
            c.drawCircle(r, r, r, fill);
            float arm = w * 0.25f, th = w * 0.045f;       // same proportions as the CSS icon (22 of 44 px, 4 px thick)
            c.drawRect(r - th, r - arm, r + th, r + arm, line);
            c.drawRect(r - arm, r - th, r + arm, r + th, line);
        }
        @Override public boolean onTouchEvent(MotionEvent e) {
            int a = e.getAction();
            if (a == MotionEvent.ACTION_DOWN) { down = true; invalidate(); return true; }
            if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL) {
                boolean inside = e.getX() >= 0 && e.getY() >= 0 && e.getX() <= getWidth() && e.getY() <= getHeight();
                down = false; invalidate();
                if (a == MotionEvent.ACTION_UP && inside) { performClick(); }
                return true;
            }
            return true;
        }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                       // localStorage = the app's data
        s.setDatabaseEnabled(true);
        s.setDatabasePath(getDir("webdata", MODE_PRIVATE).getPath()); // needed before Android 4.4 to keep localStorage
        s.setAllowFileAccess(true);
        web.setBackgroundColor(Color.rgb(0xF0, 0xF0, 0xEA));   // app background instead of white while loading
        // Android 4.x WebView sometimes does not draw a finished page until the screen is touched:
        // force a few redraws after loading (known workaround: invalidate() after load).
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) { redrawSoon(); }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Android");
        FrameLayout root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        plus = new PlusView(this);
        plus.setVisibility(View.GONE);
        plus.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { web.loadUrl("javascript:window.KK_plusTap&&window.KK_plusTap()"); } });
        root.addView(plus, new FrameLayout.LayoutParams(1, 1, Gravity.TOP | Gravity.LEFT));
        setContentView(root);
        web.loadUrl("file:///android_asset/index.html");
    }

    /** Leaving the app (e.g. switching to Term): close the on-screen keyboard, drop the input focus and show the PIN lock if one is set. */
    @Override
    protected void onPause() {
        try {
            web.loadUrl("javascript:(function(){var a=document.activeElement;if(a&&a.blur){a.blur();}if(window.KK_lockNow){window.KK_lockNow();}})()");
            web.clearFocus();
            InputMethodManager im = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
            if (im != null) { im.hideSoftInputFromWindow(web.getWindowToken(), 0); }
        } catch (Exception e) { }
        super.onPause();
    }

    /** Experiment (3.3): ask for full screen without status and navigation bar. Plain Android 4.3 shows the
     *  navigation bar again on the next touch; whether the BB10 runtime hides its black bar is to be tested. */
    private void fullscreen() {
        try {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
            if (android.os.Build.VERSION.SDK_INT >= 14) {
                getWindow().getDecorView().setSystemUiVisibility(0x2 /* HIDE_NAVIGATION */ | 0x4 /* FULLSCREEN */ | 0x1 /* LOW_PROFILE */);
            }
        } catch (Exception e) { }
    }

    private final Handler ui = new Handler();
    private final int[] REDRAW_MS = { 0, 120, 400, 1000 };
    /** Ask the WebView to draw again a few times (the old WebView sometimes skips a frame). */
    void redrawSoon() {
        for (int i = 0; i < REDRAW_MS.length; i++) {
            ui.postDelayed(new Runnable() { public void run() { if (web != null) { web.invalidate(); } } }, REDRAW_MS[i]);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) { redrawSoon(); }
        fullscreen();
    }

    @Override
    public void onBackPressed() {
        web.loadUrl("javascript:window.KK_back&&window.KK_back()");
    }

    /** Backups go to the shared "documents" folder, so they are visible over USB. */
    static File folder() {
        File root = Environment.getExternalStorageDirectory();
        File docs = new File(root, "documents");
        File dir = new File(docs.isDirectory() ? docs : root, "Kakeibo-Kompass");
        dir.mkdirs();
        return dir;
    }

    public class Bridge {
        /** JS calls this after a screen change so the old WebView really shows it. */
        @JavascriptInterface
        public void redraw() { ui.post(new Runnable() { public void run() { redrawSoon(); } }); }

        @JavascriptInterface
        public String folder() { return Main.folder().getPath(); }

        @JavascriptInterface
        public String saveFile(String name, String text) {
            try {
                File f = new File(Main.folder(), new File(name).getName());
                FileOutputStream out = new FileOutputStream(f);
                out.write(text.getBytes("UTF-8"));
                out.close();
                return f.getPath();
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public String listFiles() {
            String[] names = Main.folder().list();
            StringBuilder sb = new StringBuilder("[");
            if (names != null) {
                Arrays.sort(names);
                boolean first = true;
                for (int i = names.length - 1; i >= 0; i--) {
                    if (!names[i].toLowerCase().endsWith(".json")) continue;
                    if (!first) sb.append(',');
                    sb.append('"').append(names[i].replace("\\", "\\\\").replace("\"", "\\\"")).append('"');
                    first = false;
                }
            }
            return sb.append(']').toString();
        }

        @JavascriptInterface
        public String readFile(String name) {
            try {
                FileInputStream in = new FileInputStream(new File(Main.folder(), new File(name).getName()));
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                byte[] b = new byte[8192];
                int n;
                while ((n = in.read(b)) > 0) buf.write(b, 0, n);
                in.close();
                return buf.toString("UTF-8");
            } catch (Exception e) {
                return "";
            }
        }

        // only automatic backups may be deleted (keeps the newest ones, see autoBackup in index.html)
        @JavascriptInterface
        public boolean deleteFile(String name) {
            String n = new File(name).getName();
            if (!n.startsWith("kakeibo-auto-") || !n.endsWith(".json")) return false;
            return new File(Main.folder(), n).delete();
        }

        /** Position (CSS px, relative to the visible page) and visibility of the "+" circle. */
        @JavascriptInterface
        public boolean plus(final float x, final float y, final float size, final boolean show) {
            runOnUiThread(new Runnable() { public void run() {
                float k = web.getScale();
                int d = Math.round(size * k);
                FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(d, d, Gravity.TOP | Gravity.LEFT);
                lp.leftMargin = Math.round(x * k); lp.topMargin = Math.round(y * k);
                plus.setLayoutParams(lp);
                plus.setVisibility(show && d > 0 ? View.VISIBLE : View.GONE);
                plus.invalidate();
            } });
            return true;
        }

        @JavascriptInterface
        public void exit() {
            runOnUiThread(new Runnable() { public void run() { finish(); } });
        }
    }
}
