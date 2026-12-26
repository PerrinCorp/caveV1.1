import { useState } from 'react'

type Theme = 'light' | 'dark'
/** Tant que rien n'est choisi, l'affichage suit l'appareil : c'est alors ce thème qui est coché. */
const read = (): Theme => {
  try { const t = localStorage.getItem('theme'); if (t === 'light' || t === 'dark') return t } catch { /* ignore */ }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(read)
  const apply = (t: Theme) => {
    setTheme(t)
    document.documentElement.setAttribute('data-theme', t)
    try { localStorage.setItem('theme', t) } catch { /* ignore */ }
  }
  const opts: [Theme, string][] = [['light', 'Clair'], ['dark', 'Sombre']]
  return (
    <div className="seg" role="radiogroup" aria-label="Thème d'affichage">
      {opts.map(([v, l]) => (
        <button key={v} role="radio" aria-checked={theme === v} className={'chip' + (theme === v ? ' on' : '')} onClick={() => apply(v)}>{l}</button>
      ))}
    </div>
  )
}
