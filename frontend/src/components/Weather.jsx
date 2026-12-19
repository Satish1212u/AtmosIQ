import { Snowflake, Zap, CloudFog } from 'lucide-react'
export function WeatherIcon({ condition, large }) {
  const { icon = '03d', description, main } = condition
  const code = icon.slice(0, 2)
  return (
    <span
      role="img"
      aria-label={description || main || 'Weather'}
      className={'sky-icon i' + code + (large ? ' big' : '')}
    >
      {['01', '02', '10'].includes(code) && <i className={icon.endsWith('n') ? 'moon' : 'sun'} />}
      {code !== '01' && <i className="cloud" />}
      {['09', '10'].includes(code) && <i className="rain" />}
      {code === '13' && <Snowflake />}
      {code === '11' && <Zap fill="gold" color="gold" />}
      {code === '50' && <CloudFog />}
    </span>
  )
}

export function localDate(seconds, offset, format) {
  return new Date((seconds + offset) * 1000).toLocaleString('en-US', { timeZone: 'UTC', ...format })
}

export function dailyRanges(list, offset) {
  const days = new Map()
  for (const item of list) {
    const day = localDate(item.dt, offset, { weekday: 'short' })
    const low = item.main.temp_min ?? item.main.temp
    const high = item.main.temp_max ?? item.main.temp
    const group = days.get(day) || { day, low, high, condition: item.weather[0] }
    if (high > group.high) group.condition = item.weather[0]
    group.low = Math.min(group.low, low)
    group.high = Math.max(group.high, high)
    days.set(day, group)
  }
  return [...days.values()].slice(0, 5)
}
