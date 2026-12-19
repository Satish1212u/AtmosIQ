import { useState } from 'react'
import { MapPin, Plane, CalendarDays, ArrowRight, Droplet, Thermometer, Sparkles } from 'lucide-react'
import { Page, Panel, Metric } from '../components/Page'
import { localDate, WeatherIcon } from '../components/Weather'
import { useWeather } from '../context/WeatherContext'
import { fetchWeather, fetchForecastByLocation, fetchAirQuality } from '../services/weatherApi'
import { generateAIResponse } from '../services/aiApi'
import { getAQIStatus } from '../utils/aqiUtils'

const dateKey = (time, offset = 0) => new Date((time + offset) * 1000).toISOString().slice(0, 10)

function Trip({ result }) {
  const { weather, entries, date, air } = result
  const { temp } = useWeather()
  const [tips, setTips] = useState('')
  const [pending, setPending] = useState(false)
  const values = entries.map((item) => item.main.temp)
  const rain = entries.map((item) => item.pop).filter(Number.isFinite)
  async function ask() {
    setPending(true)
    const reply = await generateAIResponse(
      'Briefly summarize forecast disruptions and give 3 practical packing tips for ' +
        weather.name +
        ' on ' +
        date +
        ' based on the supplied forecast. Mention rain, storm, heat or wind only when supported by the data. Use plain text.',
      weather,
      air,
      { list: entries },
    )
    const layers =
      Math.min(...values) < 12 ? 'Pack a warm layer.' : 'Pack light layers for temperature changes.'
    const wet =
      rain.some((value) => value >= 0.4) ||
      entries.some((item) => ['Rain', 'Drizzle', 'Snow', 'Thunderstorm'].includes(item.weather[0].main))
    setTips(
      reply.success === false || !reply.reply
        ? 'Forecast-based tips · AI unavailable\n' + layers + (wet ? ' Bring a waterproof jacket.' : '')
        : reply.reply,
    )
    setPending(false)
  }
  return (
    <Panel title={weather.name + ' · ' + date} icon={Plane}>
      <div className="pair">
        <Metric
          icon={Thermometer}
          label="Temperature"
          value={temp(Math.min(...values)) + ' – ' + temp(Math.max(...values))}
        />
        <Metric
          icon={Droplet}
          label="Peak rain chance"
          value={rain.length ? Math.round(Math.max(...rain) * 100) + '%' : '—'}
        />
      </div>
      {entries.map((item) => (
        <div className="forecast-row" key={item.dt}>
          <b>{localDate(item.dt, weather.timezone, { hour: 'numeric', minute: '2-digit' })}</b>
          <WeatherIcon condition={item.weather[0]} />
          <span>{item.weather[0].description}</span>
          <span>{Math.round(item.wind.speed * 3.6)} km/h</span>
          <b>{temp(item.main.temp)}</b>
        </div>
      ))}
      <p className="note">
        Current air quality · {air?.list?.[0] ? getAQIStatus(air.list[0].main.aqi).label : 'Unavailable'}
      </p>
      {tips && (
        <p className="preserve" role="status">
          {tips}
        </p>
      )}
      <button className="action" onClick={ask} disabled={pending}>
        <Sparkles size={18} />
        {pending ? 'Preparing tips…' : 'Get travel advice'}
      </button>
    </Panel>
  )
}

export default function Travel() {
  const [city, setCity] = useState('')
  const [date, setDate] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const now = Date.now() / 1000
  async function check(e) {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)
    try {
      const weather = await fetchWeather(city.trim())
      if (!weather.coord) {
        setError('A live forecast is required for this destination.')
        return
      }
      const { lat, lon } = weather.coord
      const [forecast, air] = await Promise.all([
        fetchForecastByLocation(lat, lon),
        fetchAirQuality(lat, lon).catch(() => null),
      ])
      const entries = [weather, ...forecast.list.filter((i) => i.dt > now)].filter(
        (i) => dateKey(i.dt, weather.timezone) === date,
      )
      if (!entries.length) {
        setError('No forecast for that local date. Choose another day within the next five days.')
        return
      }
      setResult({ weather, entries, date, air })
    } catch {
      setError('Couldn’t load the destination. Check the city name and try again.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <Page title="Travel forecast" subtitle="Check the weather at your destination before you go.">
      <div className="split reverse">
        <Panel title="Trip details" icon={Plane}>
          <form
            onSubmit={check}
            onChange={() => {
              setError('')
              setResult(null)
            }}
          >
            <label>
              <span>
                <MapPin size={17} />
                Destination
              </span>
              <input
                required
                disabled={loading}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City or town"
              />
            </label>
            <label>
              <span>
                <CalendarDays size={17} />
                Travel date
              </span>
              <input
                required
                disabled={loading}
                type="date"
                value={date}
                min={dateKey(now - 86400)}
                max={dateKey(now + 86400 * 6)}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <p>Forecasts cover the next five days in local time.</p>
            <button className="action" disabled={loading || !city.trim() || !date}>
              {loading ? 'Checking…' : 'Check forecast'}
              <ArrowRight size={18} />
            </button>
            {error && <p role="alert">{error}</p>}
          </form>
        </Panel>
        {result ? (
          <Trip result={result} />
        ) : (
          <div className="pane travel-art">
            <svg className="flight-path" viewBox="0 0 330 108" aria-hidden="true">
              <path
                d="M18 86 Q128 -32 310 76"
                fill="none"
                stroke="currentColor"
                strokeDasharray="4 5"
                strokeWidth="2"
              />
              <circle cx="18" cy="86" r="7" stroke="white" strokeWidth="3" fill="#4474af" />
              <circle cx="310" cy="76" r="7" stroke="white" strokeWidth="3" fill="#4474af" />
              <circle cx="155" cy="25" r="24" fill="#95c8ff" />
              <Plane x="141" y="11" size="28" color="#102952" transform="rotate(46 155 25)" />
            </svg>
            <h2>{loading ? 'Finding your forecast…' : 'Where are you headed?'}</h2>
            <p>Enter a city and date to see temperature, wind and rain chances for your trip.</p>
          </div>
        )}
      </div>
    </Page>
  )
}
