import { DEFAULT_CITY } from '../../services/weatherApi'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CloudSun, X, ArrowUpRight } from 'lucide-react'
import { useWeather } from '../../context/WeatherContext'
import Policies from './Policies'

export default function Footer() {
  const [view, setView] = useState('')
  const dialog = useRef(null)
  const { weather, airQuality, loading, error, setCity } = useWeather()
  return (
    <footer className="base">
      <div className="sky-width">
        <Link to="/" className="sky-brand">
          <CloudSun size={30} />
          AtmosIQ
        </Link>
        <nav aria-label="Footer">
          <Link to="/dashboard">Weather details</Link>
          <Link to="/health">Air quality</Link>
          <Link to="/travel">Travel</Link>
          <Link to="/community">Community</Link>
        </nav>
        <div className="base-bottom">
          <span>© {new Date().getFullYear()} AtmosIQ</span>
          {['Status', 'Developer guide', 'Privacy', 'Terms'].map((name) => (
            <button
              key={name}
              onClick={() => {
                setView(name)
                dialog.current.showModal()
                dialog.current.scrollTop = 0
              }}
            >
              {name}
            </button>
          ))}
          <a href="mailto:support@atmosiq.io">Contact</a>
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-label={view}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div className="dialog-content">
          <button className="icon-button" onClick={() => dialog.current.close()} aria-label="Close">
            <X />
          </button>
          <Policies activeModal={view.toLowerCase()} />
          {view === 'Status' && (
            <>
              <h2>Data status</h2>
              <p>
                Weather ·{' '}
                {loading
                  ? 'Refreshing…'
                  : error || (!weather ? 'Unavailable' : weather.sample ? 'Sample data' : weather.name)}
              </p>
              <p>Air quality · {airQuality?.list?.length ? 'Available' : 'Unavailable'}</p>
              <button
                className="action"
                disabled={loading}
                onClick={() => setCity(weather?.name || DEFAULT_CITY)}
              >
                Refresh readings
              </button>
            </>
          )}
          {view === 'Developer guide' && (
            <>
              <h2>Developer guide</h2>
              <p>
                AtmosIQ uses React and Vite. OpenWeather supplies current conditions, forecasts and air
                pollution readings. Leaflet displays weather layers over CARTO maps.
              </p>
              <p>
                The assistant, travel checker and planner send questions and weather context to the AI
                gateway at <code>/v1/ai/chat</code>.
              </p>
              <a href="https://github.com/Satish1212u/AtmosIQ" target="_blank" rel="noreferrer">
                Source and setup instructions <ArrowUpRight size={16} />
              </a>
            </>
          )}
        </div>
      </dialog>
    </footer>
  )
}
