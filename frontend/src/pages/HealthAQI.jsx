import { Wind, Waves, Sun, Activity, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page, Panel, Metric } from '../components/Page'
import { useWeather } from '../context/WeatherContext'
import { getAQIStatus } from '../utils/aqiUtils'
import { localDate } from '../components/Weather'

const pollutants = [
  ['pm2_5', 'PM₂.₅', 'Fine particles'],
  ['pm10', 'PM₁₀', 'Coarse particles'],
  ['co', 'CO', 'Carbon monoxide'],
  ['no2', 'NO₂', 'Nitrogen dioxide'],
  ['o3', 'O₃', 'Ozone'],
]
const colors = ['#61e1bc', '#badb77', '#ffd076', '#ff986f', '#ff768f']

export default function HealthAQI() {
  const { weather, airQuality, setCity } = useWeather()
  const air = airQuality?.list?.[0]
  const index = air?.main?.aqi
  const status = index && getAQIStatus(index)
  return (
    <Page title="Air quality" subtitle="Current air quality and pollutant concentrations." needsWeather>
      {status ? (
        <>
          <div className="split">
            <Panel title="Air quality index" icon={Waves}>
              <div className="air-score" style={{ color: colors[index - 1] }}>
                <strong>{index}</strong>
                <div>
                  <h3>{status.label}</h3>
                  <p>OpenWeather scale · 1 to 5</p>
                </div>
              </div>
              <div className="air-scale">
                {colors.map((color, i) => (
                  <div key={color} style={{ '--tone': color }}>
                    <div className={index === i + 1 ? 'selected' : ''} />
                    {getAQIStatus(i + 1).label}
                  </div>
                ))}
              </div>
            </Panel>
            <Panel
              icon={Activity}
              title="Local conditions"
              action={
                <Link to="/dashboard">
                  Details <ArrowUpRight size={16} />
                </Link>
              }
            >
              <div className="pair">
                <Metric
                  icon={Wind}
                  label="Wind"
                  value={Math.round(weather.wind.speed * 3.6) + ' km/h'}
                />
                <Metric icon={Sun} label="UV index" value={weather.uv ?? 'Unavailable'} />
              </div>
              <p className="note">
                {air.dt &&
                  'Measured at ' +
                    localDate(air.dt, weather.timezone || 0, { hour: 'numeric', minute: '2-digit' }) +
                    ' local time. '}
                Check local air quality alerts for guidance specific to your area.
              </p>
            </Panel>
          </div>
          <Panel title="Pollutants" icon={Wind}>
            <div className="pollutants">
              {pollutants.map(([key, label, name]) => (
                <div key={key}>
                  <b>{label}</b>
                  <p>{name}</p>
                  <strong>{air.components?.[key] ?? '—'}</strong> <small>µg/m³</small>
                </div>
              ))}
            </div>
          </Panel>
        </>
      ) : (
        <Panel title="No air readings available" icon={Wind}>
          <p>Try another city or refresh the latest measurements.</p>
          <button className="action" onClick={() => setCity(weather.name)}>
            Refresh readings
          </button>
        </Panel>
      )}
    </Page>
  )
}
