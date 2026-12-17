package io.github.gnotesamsung7hue.theoperator

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.DownloadManager
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import org.json.JSONObject

// A thin WebView wrapper: the app itself lives in www/ (copied into assets at build time).
class MainActivity : Activity() {
    private lateinit var web: WebView
    private var pageReady = false
    private var pendingShare: String? = null
    private var pendingCamera: PermissionRequest? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        setContentView(web)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = true
        web.settings.mediaPlaybackRequiresUserGesture = false
        web.settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        web.addJavascriptInterface(Bridge(), "OperatorNative")
        web.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String) {
                pageReady = true
                pendingShare?.let { deliverShare(it) }
                pendingShare = null
            }
            // Links to websites open in the phone's browser; the app's own pages stay here.
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.scheme == "file") return false
                return try { startActivity(Intent(Intent.ACTION_VIEW, request.url)); true } catch (e: Exception) { true }
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            // Camera for scanning the PC's pairing QR.
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(request.resources)
                    } else {
                        pendingCamera = request
                        requestPermissions(arrayOf(Manifest.permission.CAMERA), 7)
                    }
                }
            }
        }
        handleIntent(intent)
        web.loadUrl("file:///android_asset/index.html")
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        val req = pendingCamera ?: return
        pendingCamera = null
        if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) req.grant(req.resources) else req.deny()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIntent(intent)
    }

    // "Share" from the YouTube app lands here.
    private fun handleIntent(i: Intent?) {
        if (i == null || i.action != Intent.ACTION_SEND) return
        val text = i.getStringExtra(Intent.EXTRA_TEXT) ?: return
        if (pageReady) deliverShare(text) else pendingShare = text
    }

    private fun deliverShare(text: String) {
        web.evaluateJavascript("window.opReceiveShare && window.opReceiveShare(" + JSONObject.quote(text) + ")", null)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("window.opBack ? window.opBack() : 'exit'") { r -> if (r == null || r.contains("exit")) finish() }
    }

    override fun onPause() { super.onPause(); web.onPause() }
    override fun onResume() { super.onResume(); web.onResume() }

    inner class Bridge {
        // Saves a finished file from the PC into Download/The Operator, with a notification.
        @JavascriptInterface
        fun saveFile(url: String, code: String, name: String): String {
            return try {
                val safe = name.replace(Regex("[\\\\/:*?\"<>|]"), "_")
                val req = DownloadManager.Request(Uri.parse(url))
                    .addRequestHeader("X-Op-Code", code)
                    .setTitle(safe)
                    .setDescription("The Operator")
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "The Operator/$safe")
                (getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager).enqueue(req)
                "ok"
            } catch (e: Exception) {
                e.message ?: "error"
            }
        }

        @JavascriptInterface
        fun copy(text: String) {
            runOnUiThread {
                (getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("link", text))
            }
        }

        @JavascriptInterface
        fun paste(): String {
            val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            val clip = cm.primaryClip ?: return ""
            if (clip.itemCount == 0) return ""
            return clip.getItemAt(0).coerceToText(this@MainActivity)?.toString() ?: ""
        }
    }
}
