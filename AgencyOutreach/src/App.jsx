import { useState } from 'react'
import AgencyScraper from './components/AgencyScraper'
import OutreachAgent from './components/OutreachAgent'
import './App.css'

const TABS = [
  { id: 'scraper', label: '🔍 Agency Scraper' },
  { id: 'outreach', label: '📧 Outreach Agent' },
]

export default function App() {
  const [tab, setTab] = useState('scraper')

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-logo">
          <span className="logo-mark">N</span>
          <span className="logo-text">Neural Ads <span className="logo-sub">Outreach Suite</span></span>
        </div>
        <nav className="app-nav">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`nav-tab${tab === t.id ? ' active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="app-main">
        {tab === 'scraper'  && <AgencyScraper />}
        {tab === 'outreach' && <OutreachAgent />}
      </main>
    </div>
  )
}
