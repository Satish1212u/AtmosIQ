import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin,
  Wind,
  Droplet,
  Eye,
  Clock3,
  CalendarDays,
  ChevronRight,
  ChevronLeft,
  ArrowUpRight,
} from 'lucide-react'
import { useWeather } from '../context/WeatherContext'
import { DEFAULT_CITY } from '../services/weatherApi'

import { WeatherIcon, localDate, dailyRanges } from '../components/Weather'
export default function Home() {
  const { weather, forecast, loading, locating, setCity, fahrenheit, setFahrenheit, temp } = useWeather()

  const [now, setNow] = useState(() => Date.now() / 1000)

  const strip = useRef(null)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now() / 1000), 15000)
    return () => clearInterval(timer)
  }, [])
  if (!weather) {
    return (
      <main className="sky-width sky-main">
        <section className="sky-current sky-pending">
          <h1 role="status">
            <MapPin aria-hidden="true" />
            {locating
              ? 'Finding your location…'
              : loading
                ? 'Loading your forecast…'
                : 'Weather unavailable'}
          </h1>
          {locating && <p>Allow location access for local weather, or search for a city.</p>}
          {(locating || !loading) && (
            <button onClick={() => setCity(DEFAULT_CITY)}>Show {DEFAULT_CITY} weather</button>
          )}
        </section>
      </main>
    )
  }
  const current = weather
  const offset = current.timezone || 0
  const { main, wind, visibility, sys, name } = current

  const country = sys?.country && new Intl.DisplayNames(['en'], { type: 'region' }).of(sys.country)
  const condition = current.weather[0]
  const list = forecast.list.filter((item) => item.dt > now)
  const days = dailyRanges([{ ...current, dt: now }, ...list], offset)
  const min = Math.min(...days.map((d) => d.low))
  const max = Math.max(...days.map((d) => d.high))
  const scroll = (direction) =>
    strip.current.scrollBy({
      left: direction * strip.current.clientWidth * 0.8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  return (
    <main className="sky-width sky-main">
      <section className="sky-current">
        <div className="sky-place">
          <h1>
            <MapPin strokeWidth={1.8} />
            {name}
            {country && ', ' + country}
          </h1>
          <div className="sky-unit" aria-label="Temperature unit">
            {['°C', '°F'].map((unit, i) => (
              <button
                key={unit}
                aria-pressed={fahrenheit === Boolean(i)}
                onClick={() => setFahrenheit(Boolean(i))}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>
        <p className="sky-date">
          {localDate(now, offset, { weekday: 'long', month: 'long', day: 'numeric' })} &nbsp;·&nbsp;{' '}
          {localDate(now, offset, { hour: 'numeric', minute: '2-digit' })}
          {current.sample && <small>{loading ? 'Preview' : 'Sample data'}</small>}
        </p>
        <div className="sky-reading">
          <strong>{temp(main.temp)}</strong>
          <WeatherIcon condition={condition} large />
        </div>
        <div className="sky-summary">
          <h2>{condition.description || condition.main}</h2>
          <span>Feels like {temp(main.feels_like ?? main.temp)}</span>
          <span>
            H: {temp(days[0].high)} &nbsp; L: {temp(days[0].low)}
          </span>
        </div>
        <div className="sky-stats">
          <div>
            <Wind />
            <span>
              Wind<b>{Math.round(wind.speed * 3.6)} km/h</b>
            </span>
          </div>
          <div>
            <Droplet />
            <span>
              Humidity<b>{main.humidity}%</b>
            </span>
          </div>
          {visibility != null && (
            <div>
              <Eye />
              <span>
                Visibility<b>{+(visibility / 1000).toFixed(1)} km</b>
              </span>
            </div>
          )}
        </div>
      </section>
      <div className="sky-grid">
        <section className="sky-panel">
          <div className="sky-heading">
            <Clock3 />
            <h2>3-hour forecast</h2>
            <button aria-label="Earlier hours" onClick={() => scroll(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Later hours" onClick={() => scroll(1)}>
              <ChevronRight />
            </button>
          </div>
          <div
            className="sky-hours"
            aria-label="Temperatures and precipitation probability"
            role="region"
            tabIndex={0}
            key={name}
            ref={strip}
          >
            {[current, ...list].map((item, i) => (
              <div key={item.dt || 'now'}>
                <span>
                  {i
                    ? localDate(item.dt, offset, {
                        hour: 'numeric',
                        ...((item.dt + offset) % 3600 && { minute: '2-digit' }),
                      })
                    : 'Now'}
                </span>
                <WeatherIcon condition={item.weather[0]} />
                <b>{temp(item.main.temp)}</b>
                <small>
                  <Droplet size={12} fill="currentColor" />
                  {item.pop == null ? '—' : Math.round(item.pop * 100) + '%'}
                </small>
              </div>
            ))}
          </div>
        </section>
        <section className="sky-panel">
          <div className="sky-heading">
            <CalendarDays />
            <h2>5-day forecast</h2>
          </div>
          {days.map(({ day, condition, low, high }, i) => (
            <div className="sky-day" key={day}>
              <span>{i ? day : 'Today'}</span>
              <WeatherIcon condition={condition} />
              <span>{temp(low)}</span>
              <div>
                <i
                  style={{
                    left: ((low - min) / (max - min || 1)) * 95 + '%',
                    right: ((max - high) / (max - min || 1)) * 95 + '%',
                  }}
                />
              </div>
              <b>{temp(high)}</b>
            </div>
          ))}
        </section>
      </div>
      <Link className="sky-details" to="/dashboard">
        View weather details <ArrowUpRight size={17} />
      </Link>
    </main>
  )
}
