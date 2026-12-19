import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Wind,
  Droplet,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Sun,
  Thermometer,
  ArrowUpRight,
  Waves,
} from 'lucide-react'
import { Page, Panel, Metric } from '../components/Page'
import { WeatherIcon, localDate, dailyRanges } from '../components/Weather'
import { useWeather } from '../context/WeatherContext'
import { getAQIStatus } from '../utils/aqiUtils'

export default function Dashboard() {
  const { weather, forecast, airQuality, temp } = useWeather()
  const air = airQuality?.list?.[0]
  const now = Date.now() / 1000
  const { sys, main, wind, visibility, timezone = 0 } = weather || {}
  const time = (dt) => (dt ? localDate(dt, timezone, { hour: 'numeric', minute: '2-digit' }) : '—')
  const daylight = sys?.sunrise && sys?.sunset && !weather.sample
  const progress = daylight ? (now - sys.sunrise) / (sys.sunset - sys.sunrise) : -1
  const days = weather
    ? dailyRanges([{ ...weather, dt: now }, ...forecast.list.filter((i) => i.dt > now)], timezone)
    : []
  return (
    <Page
      title="Weather details"
      subtitle={weather && localDate(now, timezone, { weekday: 'long', month: 'long', day: 'numeric' })}
      needsWeather
    >
      {weather && (
        <>
          <div className="metrics">
            <Metric icon={Thermometer} label="Feels like" value={temp(main.feels_like)} />
            <Metric
              icon={Wind}
              label={
                wind.deg == null
                  ? 'Wind'
                  : 'Wind · ' +
                    ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(wind.deg / 45) % 8]
              }
              value={Math.round(wind.speed * 3.6) + ' km/h'}
            />
            <Metric icon={Droplet} label="Humidity" value={main.humidity + '%'} />
            <Metric icon={Gauge} label="Pressure" value={main.pressure + ' hPa'} />
            <Metric
              icon={Eye}
              label="Visibility"
              value={visibility == null ? '—' : visibility / 1000 + ' km'}
            />
          </div>
          <div className="split">
            <Panel title="5-day forecast" icon={CalendarDays}>
              {days.map(({ day, condition, low, high }, i) => (
                <div className="forecast-row" key={day}>
                  <b>{i ? day : 'Today'}</b>
                  <WeatherIcon condition={condition} />
                  <span>{condition.description || condition.main}</span>
                  <span>{temp(low)}</span>
                  <b>{temp(high)}</b>
                </div>
              ))}
            </Panel>
            <div className="stack">
              <Panel title="Daylight" icon={Sun}>
                {daylight ? (
                  <>
                    <svg className="sun-path" viewBox="0 0 300 85" aria-hidden="true">
                      <path
                        d="M10 79 Q150 -63 290 79"
                        fill="none"
                        stroke="#ffc872"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                      />
                      <path d="M5 80 H295" stroke="#ffffff40" />
                      {progress >= 0 && progress <= 1 && (
                        <circle
                          cx={10 + 280 * progress}
                          cy={79 - 284 * progress * (1 - progress)}
                          r="8"
                          fill="#ffd17a"
                        />
                      )}
                    </svg>
                    <div className="pair">
                      <Metric icon={Sunrise} label="Sunrise" value={time(sys.sunrise)} />
                      <Metric icon={Sunset} label="Sunset" value={time(sys.sunset)} />
                    </div>
                  </>
                ) : (
                  <p>Sunrise and sunset are unavailable.</p>
                )}
              </Panel>
              <Panel
                title="Air quality"
                icon={Waves}
                action={
                  <Link to="/health">
                    Details <ArrowUpRight size={16} />
                  </Link>
                }
              >
                <p>
                  {air
                    ? getAQIStatus(air.main.aqi).label + ' · OpenWeather index ' + air.main.aqi + ' of 5'
                    : 'Air readings unavailable'}
                </p>
              </Panel>
            </div>
          </div>
        </>
      )}
    </Page>
  )
}
