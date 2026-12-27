/** Preferências de leitura, guardadas neste aparelho. */
export type Prefs = { bigText: boolean; calm: boolean }
const KEY = 'dex_prefs'

export function loadPrefs(): Prefs {
  try {
    return { bigText: false, calm: false, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return { bigText: false, calm: false }
  }
}

export function applyPrefs(prefs: Prefs) {
  document.documentElement.classList.toggle('pref-big-text', prefs.bigText)
  document.documentElement.classList.toggle('pref-calm', prefs.calm)
}

export function savePrefs(prefs: Prefs) {
  applyPrefs(prefs)
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs))
  } catch {
    /* sem armazenamento: vale até fechar a página */
  }
}
