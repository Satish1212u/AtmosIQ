import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { divIcon } from 'leaflet'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import {
  CloudRain,
  Cloud,
  Wind,
  Thermometer,
  LocateFixed,
  CloudSun,
  Pause,
  Play,
  Navigation,
} from 'lucide-react'
import { useWeather } from '../context/WeatherContext'
import { Choices, Page } from '../components/Page'
import { WeatherIcon, localDate } from '../components/Weather'
import RadarEffects from '../animations/RadarEffects'
import './radar.css'

const layers = [
  ['local', 'Local', CloudSun],
  ['precipitation_new', 'Precipitation', CloudRain],
  ['clouds_new', 'Clouds', Cloud],
  ['temp_new', 'Temperature', Thermometer],
  ['wind_new', 'Wind', Wind],
]
const key = import.meta.env.VITE_OPENWEATHER_API_KEY
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

function Recenter({ center }) {
  const map = useMap()
  return (
    <button
      className="recenter"
      aria-label="Recenter map"
      onClick={() => map.setView(center, 8, { animate: !motion.matches })}
    >
      <LocateFixed />
    </button>
  )
}

function CityWeather({ center, reading, layer, paused }) {
  const { temp } = useWeather()
  const [pin] = useState(() =>
    divIcon({
      className: 'city-weather',
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      html: document.createElement('div'),
    }),
  )
  return (
    <>
      <Marker position={center} icon={pin} keyboard={false} interactive={false} />
      {createPortal(
        <>
          <RadarEffects reading={reading} layer={layer} paused={paused} />
          <div className="radar-bubble">
            <WeatherIcon condition={reading.weather[0]} />
            <strong>{temp(reading.main.temp)}</strong>
          </div>
          <div className="radar-dot" />
        </>,
        pin.options.html,
      )}
    </>
  )
}

function RadarMap({ weather, center }) {
  const { forecast, temp } = useWeather()
  const [layer, setLayer] = useState('local')
  const [failed, setFailed] = useState(false)
  const [paused, setPaused] = useState(motion.matches)
  const [selected, setSelected] = useState(null)
  useEffect(() => {
    const change = () => setPaused(motion.matches)
    motion.addEventListener('change', change)
    return () => motion.removeEventListener('change', change)
  }, [])
  const hours = forecast.list.filter((item) => item.dt > Date.now() / 1000).slice(0, 8)
  const reading = hours.find((item) => item.dt === selected) ?? weather
  const current = reading === weather
  const time = (dt) => localDate(dt, weather.timezone || 0, { hour: 'numeric', minute: '2-digit' })
  const condition = reading.weather[0]
  const label = condition.description || condition.main
  const wind = reading.wind
  const tileLayer = layer === 'local' ? null : layer
  return (
    <div className="pane radar" data-paused={paused}>
      <Choices
        label="Map layer"
        options={layers}
        value={layer}
        onChange={(id) => {
          setLayer(id)
          setSelected(null)
          setFailed(false)
        }}
      />
      <MapContainer center={center} zoom={8} scrollWheelZoom={false}>
        <TileLayer
          className="radar-base"
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={
            'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=' +
            import.meta.env.VITE_CARTO_API_KEY
          }
        />
        {tileLayer && key && (
          <TileLayer
            key={tileLayer}
            opacity={0.85}
            eventHandlers={{ tileerror: () => setFailed(true) }}
            attribution='&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
            url={'https://tile.openweathermap.org/map/' + tileLayer + '/{z}/{x}/{y}.png?appid=' + key}
          />
        )}
        <CityWeather center={center} reading={reading} layer={layer} paused={paused} />
        <Recenter center={center} />
      </MapContainer>
      <div className="radar-report">
        <div aria-live="polite">
          <b>
            {weather.name} · {label}
          </b>
          <span>
            {current ? 'Observed' : 'Forecast'}{' '}
            {reading.dt && localDate(reading.dt, weather.timezone || 0, { weekday: 'short' })}{' '}
            {reading.dt && time(reading.dt)} · Local time
          </span>
        </div>
        {wind && (
          <div className="radar-wind">
            {wind.deg != null && (
              <Navigation size={17} style={{ transform: 'rotate(' + (wind.deg + 135) + 'deg)' }} />
            )}
            Wind {Math.round(wind.speed * 3.6)} km/h
          </div>
        )}
        <button
          className="icon-button"
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          title={paused ? 'Play animation' : 'Pause animation'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={19} /> : <Pause size={19} />}
        </button>
      </div>
      {layer === 'local' && (
        <div className="radar-hours" role="group" aria-label="Local weather for the next 24 hours">
          {[weather, ...hours].map((item, i) => (
            <button
              key={i ? item.dt : 'now'}
              aria-pressed={item === reading}
              onClick={(e) => {
                setSelected(i ? item.dt : null)
                e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
              }}
            >
              {i ? time(item.dt) : 'Now'}
              <WeatherIcon condition={item.weather[0]} />
              <b>{temp(item.main.temp)}</b>
            </button>
          ))}
        </div>
      )}
      {tileLayer && (failed || !key) && (
        <p role="status">Some weather tiles are unavailable. The base map is still visible.</p>
      )}
    </div>
  )
}

export default function Radar() {
  const { weather, refreshWeather } = useWeather()
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) refreshWeather()
    }
    const timer = setInterval(refresh, 600000)
    return () => clearInterval(timer)
  }, [refreshWeather])
  const center = weather?.coord ? [weather.coord.lat, weather.coord.lon] : null
  return (
    <Page
      title="Weather radar"
      subtitle="Animations show conditions at the pin. Select a time to preview the forecast."
      needsWeather
    >
      {center ? (
        <RadarMap key={center.join()} weather={weather} center={center} />
      ) : (
        <div className="pane">
          Radar requires live coordinates. Search for a city or use your location to try again.
        </div>
      )}
    </Page>
  )
}
