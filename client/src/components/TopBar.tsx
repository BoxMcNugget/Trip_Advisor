import { Pin, Reset, Sun, Moon } from '../icons'
import type { Theme } from '../ui'

interface Props {
  onReset: () => void
  theme: Theme
  onToggleTheme: () => void
}

export function TopBar({ onReset, theme, onToggleTheme }: Props) {
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <div className="logo" onClick={onReset} style={{ cursor: 'pointer' }}>
          <span className="mark" aria-hidden="true"><Pin style={{ width: 18, height: 18 }} /></span>
          Milepost
        </div>
        <div className="topbar-spacer" />
        <div className="startover" onClick={onReset}>
          <Reset style={{ width: 15, height: 15 }} />Start over
        </div>
        <button className="icon-btn" onClick={onToggleTheme} title="Toggle light / dark" aria-label="Toggle theme">
          {theme === 'dark' ? <Sun width={18} height={18} /> : <Moon width={18} height={18} />}
        </button>
      </div>
    </header>
  )
}
