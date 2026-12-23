// Oyun ayarları (ana menü kartı A · Ayarlar): tarayıcı deposunda saklanır.
const SETTINGS_KEY = 'takim7-habitat-settings-v1';
const DEFAULTS = { pauseAtDayEnd: true, guide: true, sound: true, openingSeen: false }; // gün sonu özeti kartı A: "gün sonunda duraklat"

export function loadSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(window.localStorage.getItem(SETTINGS_KEY) || '{}') };
  } catch { return { ...DEFAULTS }; }
}

export function saveSettings(settings) {
  try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* depolama kapalı */ }
}
