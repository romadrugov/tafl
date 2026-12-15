// Only the installed app shows the startup overlay. Run before the first paint.
try{if(window.Capacitor?.isNativePlatform?.())document.documentElement.dataset.startup='boot'}catch{}
