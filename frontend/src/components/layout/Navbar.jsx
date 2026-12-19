import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, LocateFixed, Menu, Search, X, CloudSun } from 'lucide-react'
import { useWeather } from '../../context/WeatherContext'

const main = [
  ['/', 'Overview'],
  ['/radar', 'Radar'],
  ['/assistant', 'AI Assistant'],
  ['/planner', 'Planner'],
]
const extra = [
  ['/dashboard', 'Weather details'],
  ['/travel', 'Travel'],
  ['/health', 'Air quality'],
  ['/community', 'Community'],
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { setCity, requestLocation, loading, locating, error, locationError, weather } = useWeather()
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState(false)
  const close = () => {
    setMenu(false)
    setSearch(false)
  }
  const links = (items) =>
    items.map(([to, name]) => (
      <NavLink key={to} to={to} onClick={close}>
        {name}
      </NavLink>
    ))
  function submit(event) {
    event.preventDefault()
    if (!query.trim()) return
    setCity(query.trim())
    setQuery('')
    close()
    event.currentTarget.querySelector('input').blur()
  }
  const message = loading
    ? !weather && pathname === '/'
      ? ''
      : locating
        ? 'Finding your location…'
        : 'Updating weather…'
    : locationError ||
      error ||
      (weather?.sample && pathname !== '/' ? 'Sample forecast · Live weather unavailable' : '')
  return (
    <header className="sky-header" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div className="sky-width sky-bar">
        <Link to="/" className="sky-brand" onClick={close}>
          <CloudSun size={37} strokeWidth={1.8} />
          AtmosIQ
        </Link>
        <nav aria-label="Main" className="sky-links">
          {links(main)}
        </nav>
        <div
          className="sky-more"
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(false)}
        >
          <button
            onClick={() => {
              setSearch(false)
              setMenu(!menu)
            }}
            aria-expanded={menu}
            aria-label="More pages"
            className={extra.some(([path]) => pathname === path) ? 'active' : ''}
          >
            <span>
              More <ChevronDown size={15} />
            </span>
            {menu ? <X /> : <Menu />}
          </button>
          {menu && (
            <nav className="sky-pop" aria-label="More pages">
              <div>{links(main)}</div>
              {links(extra)}
            </nav>
          )}
        </div>
        <div
          className="sky-tools"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setSearch(false)
          }}
        >
          <button
            className="sky-find"
            aria-label="Search cities"
            aria-expanded={search}
            onClick={() => setSearch(!search)}
          >
            {search ? <X /> : <Search />}
          </button>
          <form onSubmit={submit} className={search ? 'expanded' : ''} role="search">
            <button aria-label="Submit city">
              <Search size={18} />
            </button>
            <input
              key={String(search)}
              autoFocus={search}
              aria-label="City"
              type="search"
              placeholder="Search city…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
          <button
            disabled={locating}
            title="Use my location"
            aria-label="Use my location"
            onClick={() => {
              close()
              requestLocation()
            }}
          >
            <LocateFixed size={20} />
          </button>
        </div>
      </div>
      {message && !menu && !search && (
        <div role="status" className="sky-status">
          {message}
        </div>
      )}
    </header>
  )
}
