import { useState } from 'react'
import { CalendarDays, Sparkles, Clock, Droplet, Wind } from 'lucide-react'
import { Page, Panel, Choices, Metric } from '../components/Page'
import { WeatherIcon, localDate } from '../components/Weather'
import { useWeather } from '../context/WeatherContext'
import { generateAIResponse } from '../services/aiApi'

function Plan({ weather, forecast, airQuality, temp, fahrenheit }) {
  const [day, setDay] = useState(0)
  const [plans, setPlans] = useState({})
  const offset = weather.timezone || 0
  const date = (dt, format) => localDate(dt, offset, format)
  const now = Date.now() / 1000
  const dates = Array.from({ length: 5 }, (_, i) => [
    i,
    i === 0
      ? 'Today'
      : i === 1
        ? 'Tomorrow'
        : date(now + 86400 * i, { weekday: 'short', day: 'numeric' }),
  ])
  const selected = date(now + 86400 * day, { month: 'long', day: 'numeric' })
  const entries = [{ ...weather, dt: now }, ...forecast.list.filter((item) => item.dt > now)].filter(
    (item) => date(item.dt, { month: 'long', day: 'numeric' }) === selected,
  )
  const maxWind = Math.max(...entries.map((i) => i.wind?.speed ?? 0))
  const probabilities = entries.map((i) => i.pop).filter(Number.isFinite)
  const plan = plans[day]
  async function suggest() {
    setPlans((prev) => ({ ...prev, [day]: { loading: true } }))
    const result = await generateAIResponse(
      'Suggest a short practical schedule for ' +
        selected +
        ' in ' +
        weather.name +
        ' using only the supplied time slots in local time. Answer in plain text. ' +
        entries
          .map(
            (i) =>
              date(i.dt, { hour: 'numeric', minute: '2-digit' }) +
              ' ' +
              temp(i.main.temp) +
              (fahrenheit ? 'F' : 'C') +
              ' ' +
              i.weather[0].main,
          )
          .join(', '),
      weather,
      airQuality,
      { list: entries },
    )
    const fallback = result.success === false || !result.reply
    const times = entries.filter((item) => {
      const hour = new Date((item.dt + offset) * 1000).getUTCHours()
      return hour >= 7 && hour < 22
    })
    const ideas = (times.length ? times : entries).map((item) => {
      const hour = new Date((item.dt + offset) * 1000).getUTCHours()
      const wet =
        item.pop >= 0.4 || ['Rain', 'Drizzle', 'Snow', 'Thunderstorm'].includes(item.weather[0].main)
      const activity = wet
        ? 'Plan an indoor stop.'
        : hour < 7 || hour >= 19
          ? 'Keep the evening flexible.'
          : hour < 12
            ? 'Set aside time for morning errands.'
            : 'Consider a short walk.'
      return (
        date(item.dt, { hour: 'numeric', minute: '2-digit' }) +
        ' · ' +
        (item.weather[0].description || item.weather[0].main) +
        '\n' +
        activity
      )
    })
    const text = fallback
      ? 'Forecast-based ideas · AI unavailable\n\n' + ideas.join('\n\n')
      : result.reply
    setPlans((prev) => ({ ...prev, [day]: { text, failed: fallback } }))
  }
  return (
    <>
      <Choices label="Plan for" options={dates} value={day} onChange={setDay} />
      <div className="split reverse">
        <div className="stack">
          <Panel title={selected} icon={CalendarDays}>
            <div className="range">
              {temp(Math.max(...entries.map((i) => i.main.temp)))}{' '}
              <span> / {temp(Math.min(...entries.map((i) => i.main.temp)))}</span>
            </div>
            <div className="pair">
              <Metric
                icon={Droplet}
                label="Peak rain chance"
                value={probabilities.length ? Math.round(Math.max(...probabilities) * 100) + '%' : '—'}
              />
              <Metric
                icon={Wind}
                label="Peak wind"
                value={maxWind ? Math.round(maxWind * 3.6) + ' km/h' : '—'}
              />
            </div>
          </Panel>
          <Panel title="Activity ideas" icon={Sparkles}>
            <p className="preserve" role="status">
              {plan?.text || 'Create a schedule around the weather for this day.'}
            </p>
            <button className="action" disabled={plan?.loading} onClick={suggest}>
              <Sparkles size={18} />
              {plan?.loading
                ? 'Planning…'
                : plan?.failed
                  ? 'Try again'
                  : plan
                    ? 'Regenerate plan'
                    : 'Plan my day'}
            </button>
          </Panel>
        </div>
        <Panel title="Forecast timeline" icon={Clock}>
          {entries.map((item) => (
            <div className="forecast-row" key={item.dt}>
              <b>{item.dt === now ? 'Now' : date(item.dt, { hour: 'numeric', minute: '2-digit' })}</b>
              <WeatherIcon condition={item.weather[0]} />
              <span>{item.weather[0].description || item.weather[0].main}</span>
              <span>{item.pop == null ? '—' : Math.round(item.pop * 100) + '%'}</span>
              <b>{temp(item.main.temp)}</b>
            </div>
          ))}
        </Panel>
      </div>
    </>
  )
}

export default function Planner() {
  const data = useWeather()
  return (
    <Page
      title="Daily planner"
      subtitle="Choose a day to plan around the forecast."
      needsWeather
      className="planner"
    >
      <Plan key={data.weather?.dt || data.city} {...data} />
    </Page>
  )
}
