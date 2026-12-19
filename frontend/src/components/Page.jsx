import { DEFAULT_CITY } from '../services/weatherApi'
import { MapPin } from 'lucide-react'
import { useWeather } from '../context/WeatherContext'
import { WeatherIcon } from './Weather'

export function Page({ title, subtitle, children, className = '', needsWeather = false }) {
  const { weather, temp, fahrenheit, loading, setCity } = useWeather()
  return (
    <main className={'sky-width workspace ' + className}>
      <div className="page-title">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {weather && (
          <div className="city-tag">
            <MapPin size={17} />
            {weather.name}
            <WeatherIcon condition={weather.weather[0]} />
            {temp(weather.main.temp)}
            {fahrenheit ? 'F' : 'C'}
          </div>
        )}
      </div>
      {needsWeather && !weather ? (
        <div className="pane" role="status">
          {loading ? (
            'Loading conditions…'
          ) : (
            <button className="action" onClick={() => setCity(DEFAULT_CITY)}>
              Reload weather
            </button>
          )}
        </div>
      ) : (
        children
      )}
    </main>
  )
}

export function Panel({ icon: Icon, title, children, className = '', action }) {
  return (
    <section className={'pane ' + className}>
      <div className="pane-top">
        <h2>
          {Icon && <Icon size={21} />}
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Metric({ icon: Icon, label, value }) {
  return (
    <div className="metric">
      <span>
        {Icon && <Icon size={18} />}
        {label}
      </span>
      <strong>{value}</strong>
    </div>
  )
}

export function Choices({ options, value, onChange, label }) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {options.map(([id, name, Icon]) => (
        <button type="button" key={id} aria-pressed={value === id} onClick={() => onChange(id)}>
          {Icon && <Icon size={17} />}
          {name}
        </button>
      ))}
    </div>
  )
}
