package host

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.ui.InternalComposeUiApi
import androidx.compose.ui.LocalSystemTheme
import androidx.compose.ui.Modifier
import androidx.compose.ui.SystemTheme
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.navigationevent.DirectNavigationEventInput
import androidx.navigationevent.NavigationEventDispatcher
import androidx.navigationevent.NavigationEventDispatcherOwner
import androidx.navigationevent.compose.LocalNavigationEventDispatcherOwner

/** What the page can change while an app runs. */
var version by mutableStateOf("")
var dark by mutableStateOf(false)
var fontScale by mutableStateOf(1f)
var rtl by mutableStateOf(false)
var ios by mutableStateOf(true)
var offline = false

var onCount: (String) -> Unit = {}
fun count(name: String) = onCount(name)

private val backInput = DirectNavigationEventInput()
private val backOwner = object : NavigationEventDispatcherOwner {
    override val navigationEventDispatcher = NavigationEventDispatcher().also { it.addInput(backInput) }
}
fun goBack() = backInput.backCompleted()

@OptIn(InternalComposeUiApi::class)
@Composable
fun Host() {
    val screen = LocalDensity.current
    CompositionLocalProvider(
        LocalSystemTheme provides if (dark) SystemTheme.Dark else SystemTheme.Light,
        LocalDensity provides Density(screen.density, fontScale),
        LocalLayoutDirection provides if (rtl) LayoutDirection.Rtl else LayoutDirection.Ltr,
        LocalNavigationEventDispatcherOwner provides backOwner,
    ) {
        key(version) { Surface(Modifier.fillMaxSize()) { v.App(version) } }
    }
}
