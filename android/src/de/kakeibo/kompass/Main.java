package de.kakeibo.kompass;

import android.app.Activity;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.graphics.Color;
import android.view.Window;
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
        setContentView(web);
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

        @JavascriptInterface
        public void exit() {
            runOnUiThread(new Runnable() { public void run() { finish(); } });
        }
    }
}
