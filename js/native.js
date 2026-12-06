/* Puente con Capacitor: barra de estado, splash, botón atrás y hápticos.
   En web no hace nada; los plugins se cargan solo dentro de la app nativa. */
export async function setupNative() {
  const capacitor = window.Capacitor;
  if (!capacitor || typeof capacitor.isNativePlatform !== 'function' || !capacitor.isNativePlatform()) return;

  document.documentElement.classList.add('capacitor-native');

  try {
    const [{ App }, { StatusBar, Style }, { SplashScreen }, { Haptics, ImpactStyle }] = await Promise.all([
      import('@capacitor/app'),
      import('@capacitor/status-bar'),
      import('@capacitor/splash-screen'),
      import('@capacitor/haptics')
    ]);

    const applyStatusBar = theme => {
      const color = theme === 'light' ? '#ffffff' : '#17171a';
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      StatusBar.setBackgroundColor({ color }).catch(() => {});
      StatusBar.setStyle({ style: theme === 'light' ? Style.Light : Style.Dark }).catch(() => {});
    };

    applyStatusBar(document.documentElement.dataset.theme);
    window.addEventListener('grandande:theme', event => applyStatusBar(event.detail?.theme));

    App.addListener('backButton', () => {
      if (document.querySelector('.auth-screen, [role="dialog"]')) {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
        return;
      }
      if (window.location.hash && !window.location.hash.startsWith('#/inicio')) {
        window.history.back();
        return;
      }
      App.exitApp();
    });

    document.addEventListener('click', event => {
      const link = event.target?.closest?.('.bottom-nav a, .side-nav a');
      if (!link || link.getAttribute('aria-current') === 'page') return;
      Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    }, { passive: true });

    await SplashScreen.hide().catch(() => {});
  } catch (error) {
    console.warn('Grandande: no se pudieron inicializar los ajustes nativos.', error);
  }
}
