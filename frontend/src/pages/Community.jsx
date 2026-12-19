import { useState } from 'react'
import {
  NotebookPen,
  CloudRain,
  CloudFog,
  Sun,
  TriangleAlert,
  MessagesSquare,
  Trash2,
  Plus,
} from 'lucide-react'
import { Page, Panel, Choices } from '../components/Page'
import { useWeather } from '../context/WeatherContext'

const types = [
  ['Rain', 'Rain', CloudRain],
  ['Fog', 'Fog', CloudFog],
  ['Hazard', 'Hazard', TriangleAlert],
  ['Clear', 'Clear', Sun],
]
const examples = [
  {
    id: 1,
    location: 'Geneva Quayside',
    type: 'Fog',
    text: 'Fog is rolling in across the harbor. I can barely see the other side.',
  },
  {
    id: 2,
    location: 'Alpine Foothills',
    type: 'Rain',
    text: 'A burst of heavy rain just passed through. The roads are still wet.',
  },
  {
    id: 3,
    location: 'Upper Terrace',
    type: 'Clear',
    text: 'The clouds have cleared and the mountain peaks are visible again.',
  },
]
const storageKey = 'atmosiq_reports'
function readReports() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || []
  } catch {
    return []
  }
}
export default function Community() {
  const { city } = useWeather()
  const [reports, setReports] = useState(readReports)
  const [text, setText] = useState('')
  const [type, setType] = useState('Rain')
  const [message, setMessage] = useState('')
  function save(next, notice) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setReports(next)
      if (next.length > reports.length) setText('')
      setMessage(notice)
    } catch {
      setMessage('Storage unavailable. Allow local storage to save reports.')
    }
  }
  function submit(e) {
    e.preventDefault()
    if (!text.trim() || !city) return
    save(
      [{ id: Date.now(), location: city, type, text: text.trim() }, ...reports],
      'Report saved on this device.',
    )
  }
  return (
    <Page title="Community journal" subtitle="Keep a local record of the weather you see.">
      <div className="split reverse">
        <Panel title="New report" icon={NotebookPen}>
          <form onSubmit={submit}>
            <Choices label="Observation type" options={types} value={type} onChange={setType} />
            <label>
              Observation in {city || 'your city'}
              <textarea
                maxLength={500}
                rows={5}
                placeholder="What’s happening outside?"
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  setMessage('')
                }}
              />
            </label>
            <button className="action" disabled={!text.trim() || !city}>
              <Plus size={18} />
              Save report
            </button>
            <p role="status">{message || 'Reports stay in this browser and are not published.'}</p>
          </form>
        </Panel>
        <Panel title="Weather reports" icon={MessagesSquare}>
          {[...reports, ...examples].map((item) => {
            const Icon = types.find(([id]) => id === item.type)[2]
            const example = examples.includes(item)
            return (
              <article className="report" key={item.id}>
                <div className="symbol">
                  <Icon />
                </div>
                <div>
                  <h3>
                    {item.type} · {item.location}
                  </h3>
                  <small>{example ? 'Example' : new Date(item.id).toLocaleString()}</small>
                  <p>{item.text}</p>
                </div>
                {!example && (
                  <button
                    className="icon-button"
                    aria-label="Delete report"
                    onClick={() =>
                      save(
                        reports.filter((r) => r !== item),
                        'Report deleted.',
                      )
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </article>
            )
          })}
        </Panel>
      </div>
    </Page>
  )
}
