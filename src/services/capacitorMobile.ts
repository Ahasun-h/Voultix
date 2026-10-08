import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { App as CapApp } from "@capacitor/app";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

export const isNativeMobile = Capacitor.isNativePlatform();
export const mobilePlatform = Capacitor.getPlatform(); // 'ios' | 'android' | 'web'

/**
 * Initializes mobile-specific native environment (Status Bar, Splash Screen, Back Button).
 * Safe to call on Web, iOS, or Android (gracefully no-ops on Web).
 */
export async function initializeNativeMobileApp(onBackButton?: () => boolean): Promise<void> {
  if (!isNativeMobile) return;

  try {
    // 1. Configure Status Bar
    if (Capacitor.isPluginAvailable("StatusBar")) {
      await StatusBar.setStyle({ style: Style.Dark });
      if (mobilePlatform === "android") {
        await StatusBar.setBackgroundColor({ color: "#020617" });
      }
    }

    // 2. Hide Splash Screen after React has mounted
    if (Capacitor.isPluginAvailable("SplashScreen")) {
      await SplashScreen.hide();
    }

    // 3. Android Hardware Back Button listener
    if (Capacitor.isPluginAvailable("App")) {
      CapApp.addListener("backButton", ({ canGoBack }) => {
        if (onBackButton) {
          const handled = onBackButton();
          if (handled) return;
        }

        if (canGoBack) {
          window.history.back();
        } else {
          CapApp.exitApp();
        }
      });
    }

    console.log(`[Voultix Mobile] Native runtime initialized on ${mobilePlatform}`);
  } catch (err) {
    console.warn("[Voultix Mobile] Error initializing native bridge:", err);
  }
}

/**
 * Native Haptic Feedback trigger for touch buttons, scans, and vault unlock
 */
export async function triggerHaptic(style: ImpactStyle = ImpactStyle.Light): Promise<void> {
  if (!isNativeMobile) return;
  try {
    if (Capacitor.isPluginAvailable("Haptics")) {
      await Haptics.impact({ style });
    }
  } catch {
    // Graceful fallback
  }
}
