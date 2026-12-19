import { useEffect, useRef, useState } from 'react'
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  CloudRain,
  Wind,
  CalendarDays,
  Plane,
} from 'lucide-react'
import { useWeather } from '../context/WeatherContext'
import { generateAIResponse } from '../services/aiApi'
import { Page } from '../components/Page'

const prompts = [
  [CloudRain, 'Will it rain today?'],
  [Wind, 'How’s the air quality?'],
  [CalendarDays, 'When should I go for a walk?'],
  [Plane, 'What should I pack tomorrow?'],
]
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition

function Chat({ weather, airQuality, forecast }) {
  const [messages, setMessages] = useState([])
  const [query, setQuery] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(null)
  const mic = useRef(null)
  const log = useRef(null)
  useEffect(() => {
    const el = log.current
    el.scrollTop = el.scrollHeight
  }, [messages, waiting])
  useEffect(
    () => () => {
      mic.current?.abort()
      window.speechSynthesis?.cancel()
    },
    [],
  )
  function listen() {
    if (listening) {
      mic.current.stop()
      return
    }
    const recognition = new Recognition()
    mic.current = recognition
    setError('')
    recognition.onresult = (e) => setQuery(e.results[0][0].transcript)
    recognition.onerror = () =>
      setError('Voice input unavailable. Check microphone access or type your question.')
    recognition.onend = () => setListening(false)
    recognition.start()
    setListening(true)
  }
  function play(text, id) {
    window.speechSynthesis.cancel()
    if (playing === id) {
      setPlaying(null)
      return
    }
    const audio = new SpeechSynthesisUtterance(text)
    audio.onend = audio.onerror = () => setPlaying(null)
    window.speechSynthesis.speak(audio)
    setPlaying(id)
  }
  async function send(text) {
    if (!text.trim() || waiting) return
    setQuery('')
    setError('')
    setWaiting(true)
    setMessages((prev) => [...prev, { user: true, text: text.trim() }])
    const result = await generateAIResponse(text.trim(), weather, airQuality, forecast)
    setMessages((prev) => [
      ...prev,
      {
        text: result.reply || 'No answer received. Try again.',
        fallback: result.fallbackTriggered,
        retry: result.success === false ? text : null,
      },
    ])
    setWaiting(false)
  }
  return (
    <section className="pane chat">
      <div className="chat-content" role="log" ref={log}>
        {!messages.length && (
          <div className="welcome">
            <div className="orb">
              <Sparkles size={32} />
            </div>
            <h2>What would you like to know?</h2>
            <p>Ask about {weather?.name || 'the weather'} in English, Hindi or Hinglish.</p>
            <div className="prompts">
              {prompts.map(([Icon, text]) => (
                <button key={text} onClick={() => send(text)}>
                  <Icon size={19} />
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map(({ user, text, retry, fallback }, i) => (
          <div className={'bubble ' + (user ? 'mine' : '')} key={i}>
            <b>{user ? 'You' : fallback ? 'AtmosIQ · Fallback response' : 'AtmosIQ'}</b>
            <div>{text}</div>
            {retry ? (
              <button onClick={() => send(retry)} disabled={waiting}>
                <RotateCcw size={15} /> Retry
              </button>
            ) : null}
            {!user && window.speechSynthesis && (
              <button onClick={() => play(text, i)}>
                {playing === i ? (
                  <>
                    <VolumeX size={16} /> Stop
                  </>
                ) : (
                  <>
                    <Volume2 size={16} /> Listen
                  </>
                )}
              </button>
            )}
          </div>
        ))}
        {waiting && <p role="status">Preparing your answer…</p>}
      </div>
      {error && <p role="alert">{error}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(query)
        }}
      >
        {Recognition && (
          <button
            type="button"
            className="icon-button"
            aria-label="Voice input"
            aria-pressed={listening}
            onClick={listen}
          >
            {listening ? <MicOff /> : <Mic />}
          </button>
        )}
        <input
          aria-label="Question"
          placeholder={listening ? 'Listening…' : 'Ask about the weather…'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button aria-label="Send question" className="action" disabled={waiting || !query.trim()}>
          <Send size={19} />
        </button>
      </form>
    </section>
  )
}
export default function Assistant() {
  const { weather, airQuality, forecast } = useWeather()
  return (
    <Page
      title="AI assistant"
      subtitle="Get answers based on your local forecast."
      className="assistant"
      needsWeather
    >
      <Chat key={weather?.name} weather={weather} airQuality={airQuality} forecast={forecast} />
    </Page>
  )
}
