import { useState } from 'react'

type Theme = 'system' | 'light' | 'dark'
const read = (): Theme => { try { const t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : 'system' } catch { return 'system' } }

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(read)
  const apply = (t: Theme) => {
    setTheme(t)
    if (t === 'system') document.documentElement.removeAttribute('data-theme')
    else document.documentElement.setAttribute('data-theme', t)
    try { if (t === 'system') localStorage.removeItem('theme'); else localStorage.setItem('theme', t) } catch { /* ignore */ }
  }
  const opts: [Theme, string][] = [['system', 'Système'], ['light', 'Clair'], ['dark', 'Sombre']]
  return (
    <div className="seg" role="radiogroup" aria-label="Thème d'affichage">
      {opts.map(([v, l]) => (
        <button key={v} role="radio" aria-checked={theme === v} className={'chip' + (theme === v ? ' on' : '')} onClick={() => apply(v)}>{l}</button>
      ))}
    </div>
  )
}
