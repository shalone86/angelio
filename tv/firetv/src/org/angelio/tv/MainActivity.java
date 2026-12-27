package org.angelio.tv;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Angelio on a TV: angelio.org on the whole screen, with no address bar and no mouse pointer. The remote's arrows and OK go straight
 * to the page (kit/gamepad.js moves the highlight), and Back goes back, or leaves the app from its first page. When the site updates, so does this.
 */
public class MainActivity extends Activity {
  static final String HOME = "https://angelio.org/watch/?tv=1";
  static final String OFFLINE = "file:///android_asset/offline.html";
  private WebView web;
  private boolean lost = false;                                         // the "no internet" page is showing
  private ConnectivityManager net;
  private final ConnectivityManager.NetworkCallback back = new ConnectivityManager.NetworkCallback() {
    @Override public void onAvailable(Network n) { runOnUiThread(() -> { if (lost) web.postDelayed(() -> { if (lost) home(); }, 1500); }); }
  };

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);   // a lesson is watched without touching the remote
    build();
    if (saved == null || web.restoreState(saved) == null) home();
    net = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
    if (net != null) net.registerDefaultNetworkCallback(back);
  }

  private void home() { lost = false; web.loadUrl(HOME); }

  private void build() {
    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#171433"));
    web.setLayoutParams(new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true); s.setSupportZoom(false); s.setTextZoom(100);
    s.setAllowContentAccess(false); s.setAllowFileAccess(false); s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); s.setGeolocationEnabled(false);
    s.setUserAgentString(s.getUserAgentString() + " AngelioTV/1.0");
    CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return r.isForMainFrame() && !ours(r.getUrl()); }   // no way out to the rest of the internet
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) { lost = true; v.loadUrl(OFFLINE); } }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {   // the TV ran out of memory: start again instead of closing
        ((ViewGroup) v.getParent()).removeView(v); v.destroy(); build(); home(); return true;
      }
    });
    setContentView(web);
    web.setFocusable(true); web.setFocusableInTouchMode(true); web.requestFocus();
  }

  /** Only angelio.org itself (and its own subdomains), over https. */
  static boolean ours(Uri u) {
    String h = u.getHost();
    return "https".equals(u.getScheme()) && h != null && (h.equals("angelio.org") || h.endsWith(".angelio.org"));
  }
  /** The first page, where Back leaves the app. */
  static boolean isHome(String url) {
    if (url == null) return true;
    Uri u = Uri.parse(url); String f = u.getFragment(), p = u.getPath();
    return "file".equals(u.getScheme()) || ((f == null || f.isEmpty() || f.equals("/")) && (p == null || p.equals("/watch/") || p.equals("/watch") || p.equals("/")));
  }

  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    switch (e.getKeyCode()) {
      case KeyEvent.KEYCODE_BACK:
        if (e.getAction() == KeyEvent.ACTION_UP && !e.isCanceled()) goBack();
        return true;
      case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_BUTTON_SELECT: case KeyEvent.KEYCODE_NUMPAD_ENTER:   // OK is Enter for a page
        if (lost) { if (e.getAction() == KeyEvent.ACTION_UP) home(); return true; }
        return web.dispatchKeyEvent(as(e, KeyEvent.KEYCODE_ENTER));
      case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: case KeyEvent.KEYCODE_MEDIA_PLAY: case KeyEvent.KEYCODE_MEDIA_PAUSE:   // the play button is the space bar: play and pause
        return web.dispatchKeyEvent(as(e, KeyEvent.KEYCODE_SPACE));
      default: return super.dispatchKeyEvent(e);
    }
  }
  private static KeyEvent as(KeyEvent e, int code) { return new KeyEvent(e.getDownTime(), e.getEventTime(), e.getAction(), code, e.getRepeatCount(), 0); }

  private void goBack() {
    final boolean[] heard = { false };
    web.postDelayed(() -> { if (!heard[0]) { heard[0] = true; if (web.canGoBack()) web.goBack(); else finish(); } }, 1500);   // a page that is stuck can't hold anyone in the app
    web.evaluateJavascript("location.href", (v) -> {                     // the page's own address: a step inside a page (#/…) isn't always in getUrl() yet
      if (heard[0]) return; heard[0] = true;
      String url = v == null || v.length() < 3 ? web.getUrl() : v.substring(1, v.length() - 1);
      if (isHome(url)) { finish(); return; }
      long t = SystemClock.uptimeMillis();
      web.dispatchKeyEvent(new KeyEvent(t, t, KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ESCAPE, 0)); web.dispatchKeyEvent(new KeyEvent(t, t, KeyEvent.ACTION_UP, KeyEvent.KEYCODE_ESCAPE, 0));
    });
  }

  @Override protected void onPause() { super.onPause(); web.onPause(); web.pauseTimers(); }   // Home: the voice and the music stop
  @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); web.requestFocus(); }
  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
  @Override protected void onDestroy() {
    if (net != null) try { net.unregisterNetworkCallback(back); } catch (RuntimeException e) { /* it was never on */ }
    if (web != null) { web.setVisibility(View.GONE); web.destroy(); }
    super.onDestroy();
  }
}
