@file:OptIn(kotlin.js.ExperimentalWasmJsInterop::class)

import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.window.ComposeViewport
import kotlinx.browser.document

// The page (kmp/kmpframe.js) calls window.kmpSet(name, value), and hears from window.kmpSay(kind, text).
@JsFun("(f) => { window.kmpSet = f; }")
private external fun listen(f: (String, String) -> Unit)

@JsFun("(kind, text) => { window.kmpSay && window.kmpSay(kind, text); }")
private external fun say(kind: String, text: String)

@OptIn(ExperimentalComposeUiApi::class)
fun main() {
    host.onCount = { say("count", it) }
    listen { name, value ->
        when (name) {
            "version" -> host.version = value
            "dark" -> host.dark = value == "true"
            "text" -> host.fontScale = value.toFloat()
            "rtl" -> host.rtl = value == "true"
            "ios" -> host.ios = value == "true"
            "offline" -> host.offline = value == "true"
            "back" -> host.goBack()
        }
    }
    say("ready", "")
    ComposeViewport(document.body!!) { host.Host() }
}
