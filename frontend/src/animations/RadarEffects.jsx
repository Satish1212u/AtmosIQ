import { useEffect, useRef } from 'react'

function effectFor(reading, layer) {
  const { main, icon, id } = reading.weather[0]
  if (layer === 'wind_new') return reading.wind?.speed ? 'wind' : 'none'
  if (layer === 'temp_new') return 'temperature'
  if (layer === 'clouds_new') return reading.clouds?.all === 0 ? 'none' : 'clouds'
  if (layer === 'precipitation_new' && !['Rain', 'Drizzle', 'Snow', 'Thunderstorm'].includes(main))
    return 'none'
  switch (main) {
    case 'Rain':
      return id === 511 ? 'sleet' : 'rain'
    case 'Drizzle':
      return 'drizzle'
    case 'Snow':
      return id >= 611 && id <= 616 ? 'sleet' : 'snow'
    case 'Thunderstorm':
      return 'storm'
    case 'Tornado':
      return 'tornado'
    case 'Squall':
    case 'Wind':
      return 'wind'
    case 'Dust':
    case 'Sand':
    case 'Ash':
    case 'Smoke':
      return 'dust'
    case 'Fog':
    case 'Mist':
    case 'Haze':
      return 'fog'
    case 'Clear':
      return icon?.endsWith('n') ? 'night' : 'sun'
    default:
      return 'clouds'
  }
}

const colors = {
  rain: '#51b9ff',
  drizzle: '#63daff',
  snow: '#cff7ff',
  sleet: '#a3d6ff',
  storm: '#b499ff',
  sun: '#ffbf58',
  night: '#acaaff',
  clouds: '#b4ceef',
  fog: '#c1d4dc',
  wind: '#58efd8',
  dust: '#efba70',
  tornado: '#bcb0ff',
}
const tau = Math.PI * 2
const wrap = (x) => (((x % 500) + 500) % 500) - 250

// Coordinates are local to the city marker. The effects illustrate a point reading, not a measured storm footprint.
function draw(ctx, kind, reading, time, particles) {
  if (kind === 'none') return
  const speed = reading.wind?.speed ?? 0
  const direction = (((reading.wind?.deg ?? 270) + 90) * Math.PI) / 180
  const drift = Math.cos(direction) * Math.min(110, speed * 9)
  const color =
    colors[kind] ?? (reading.main.temp < 10 ? '#77dcff' : reading.main.temp < 25 ? '#ffc96b' : '#ff855c')
  const amount = reading.rain?.['1h'] ?? (reading.rain?.['3h'] != null ? reading.rain['3h'] / 3 : null)
  ctx.clearRect(-250, -250, 500, 500)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 245)
  glow.addColorStop(0, color + '69')
  glow.addColorStop(1, color + '00')
  ctx.fillStyle = glow
  ctx.fillRect(-250, -250, 500, 500)
  ctx.strokeStyle = ctx.fillStyle = color
  ctx.lineCap = 'round'
  if (kind === 'sun' || kind === 'temperature') {
    ctx.save()
    ctx.rotate(time * 0.09)
    if (kind === 'sun') {
      for (let i = 0; i < 24; i++) {
        ctx.rotate(tau / 24)
        ctx.globalAlpha = 0.32 + 0.14 * Math.sin(i + time)
        ctx.lineWidth = i % 2 ? 2 : 4
        ctx.beginPath()
        ctx.moveTo(108, 0)
        ctx.lineTo((i % 2 ? 143 : 177) + Math.sin(time + i) * 8, 0)
        ctx.stroke()
      }
    }
    for (let i = 0; i < 3; i++) {
      const phase = (time * 0.2 + i / 3) % 1
      ctx.globalAlpha = 0.55 * (1 - phase)
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0, 0, 65 + phase * 145, 0, tau)
      ctx.stroke()
    }
    ctx.restore()
    return
  }
  if (kind === 'wind') ctx.rotate(direction)
  const count =
    {
      drizzle: 66,
      clouds: Math.round(5 + (reading.clouds?.all ?? 50) / 10),
      fog: 32,
      night: 84,
      wind: 56,
      tornado: 80,
      rain: Number.isFinite(amount) ? Math.min(210, 78 + amount * 20) : 140,
    }[kind] ?? 170
  for (let i = 0; i < count; i++) {
    const { x, y, z } = particles[i]
    const t = time * (0.5 + z * 0.8)
    ctx.globalAlpha = 0.35 + z * 0.6
    ctx.lineWidth = 0.8 + z
    ctx.beginPath()
    if (kind === 'night') {
      ctx.globalAlpha = 0.55 + 0.4 * Math.sin(t * 2 + i)
      ctx.arc(x, y, 1 + z * 1.5, 0, tau)
      ctx.fill()
    } else if (kind === 'clouds' || kind === 'fog') {
      const fog = kind === 'fog'
      const px = wrap(x + t * (Math.abs(drift) < 1 ? 9 : drift * 0.22))
      const py = y * 0.78 + Math.sin(t + i) * 6
      ctx.save()
      ctx.translate(px, py)
      ctx.scale(1, fog ? 0.09 : 0.34)
      const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 110)
      haze.addColorStop(0, color + '79')
      haze.addColorStop(1, color + '00')
      ctx.fillStyle = haze
      ctx.fillRect(-110, -110, 220, 220)
      if (!fog) {
        ctx.scale(0.48, 0.9)
        ctx.translate(-48, -33)
        ctx.fillRect(-110, -110, 220, 220)
        ctx.translate(78, -16)
        ctx.fillRect(-110, -110, 220, 220)
      }
      ctx.restore()
    } else if (kind === 'wind' || kind === 'dust') {
      const px = wrap(x + t * (45 + speed * 12))
      const py = y + Math.sin(i + t) * 9
      ctx.moveTo(px, py)
      ctx.quadraticCurveTo(px + 20, py + 3, px + (kind === 'wind' ? 44 : 4), py)
      ctx.stroke()
    } else if (kind === 'tornado') {
      const h = wrap(y - t * 23)
      const r = 90 - h * 0.28
      ctx.ellipse(0, h, r, 12, 0, t * 3 + i, t * 3 + i + 0.65)
      ctx.stroke()
    } else {
      const flake = kind === 'snow' || (kind === 'sleet' && i % 2)
      const px = wrap(x + drift * t * (flake ? 0.3 : 1) + (flake ? Math.sin(t + i) * 13 : 0))
      const py = wrap(y + t * (flake ? 45 : kind === 'drizzle' ? 180 : 360))
      if (flake) {
        ctx.fillStyle = 'white'
        ctx.arc(px, py, 1 + z * 2, 0, tau)
        ctx.fill()
      } else {
        const length = kind === 'drizzle' ? 6 : 16
        ctx.moveTo(px, py)
        ctx.lineTo(px + (drift * length) / 360, py + length)
        ctx.stroke()
      }
    }
  }
  if (kind === 'storm') {
    ctx.globalAlpha = Math.max(0, Math.cos(time * 1.6)) ** 8
    ctx.strokeStyle = '#fff3ac'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(115, -145)
    ctx.lineTo(77, -87)
    ctx.lineTo(105, -90)
    ctx.lineTo(69, -29)
    ctx.stroke()
  }
}

export default function RadarEffects({ reading, layer, paused }) {
  const ref = useRef(null)
  const kind = effectFor(reading, layer)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const particles = Array.from({ length: 210 }, () => ({
      x: Math.random() * 500 - 250,
      y: Math.random() * 500 - 250,
      z: Math.random(),
    }))
    let frame,
      previous = 0,
      elapsed = 0
    function tick(now) {
      if (now - previous >= 33 || !previous) {
        if (previous) elapsed += Math.min(now - previous, 80) / 1000
        previous = now
        ctx.save()
        ctx.setTransform(2, 0, 0, 2, 500, 500)
        draw(ctx, kind, reading, elapsed, particles)
        ctx.restore()
      }
      frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && !paused && kind !== 'none') tick(performance.now())
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [kind, reading, paused])
  return (
    <canvas
      className="radar-effects"
      aria-hidden="true"
      data-effect={kind}
      ref={ref}
      width="1000"
      height="1000"
    />
  )
}
