import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import {
  DEFAULT_CITY,
  MOCK_WEATHER,
  sampleForecast,
  fetchWeather,
  fetchForecast,
  fetchWeatherByLocation,
  fetchForecastByLocation,
  fetchAirQuality,
} from '../services/weatherApi'

const WeatherContext = createContext()

export const useWeather = () => useContext(WeatherContext)

export const WeatherProvider = ({ children }) => {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [airQuality, setAirQuality] = useState(null)
  const [phase, setPhase] = useState('locating')
  const loading = phase !== null
  const locating = phase === 'locating'
  const [error, setError] = useState(null)
  const [locationError, setLocationError] = useState(null)

  const [fahrenheit, setFahrenheit] = useState(false)
  const temp = (value) =>
    Number.isFinite(value) ? Math.round(fahrenheit ? value * 1.8 + 32 : value) + '°' : '—'
  // Memory System
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem('atmosiq_profile')
    return saved ? JSON.parse(saved) : { name: 'User', favorites: [], preferences: { unit: 'metric' } }
  })
  const [welcomeMessage, setWelcomeMessage] = useState(null)

  const updateProfile = (updates) => {
    const updated = { ...userProfile, ...updates }
    setUserProfile(updated)
    localStorage.setItem('atmosiq_profile', JSON.stringify(updated))
  }

  const sequence = useRef(0)
  const lastQuery = useRef(null)
  const loadData = useCallback(async function fetchData(cityName, coords, initial = false) {
    const id = ++sequence.current
    setPhase('weather')
    setError(null)
    setLocationError(null)
    try {
      const current = coords ? await fetchWeatherByLocation(...coords) : await fetchWeather(cityName)
      const [future, air] = await Promise.all([
        coords ? fetchForecastByLocation(...coords) : fetchForecast(cityName),
        coords || current.coord
          ? fetchAirQuality(...(coords ?? [current.coord.lat, current.coord.lon])).catch(() => null)
          : null,
      ])
      if (id !== sequence.current) return
      lastQuery.current = { cityName, coords }
      setWeather(current)
      setForecast(future)
      setAirQuality(air)
      setCity(current.name)
    } catch {
      if (id !== sequence.current) return
      if (initial && coords) return fetchData(DEFAULT_CITY, null, true)
      if (initial) {
        setWeather(MOCK_WEATHER)
        setCity(MOCK_WEATHER.name)
        setForecast(sampleForecast())
      } else {
        setError('Weather unavailable. Check the city or try again.')
      }
    } finally {
      if (id === sequence.current) setPhase(null)
    }
  }, [])

  const refreshWeather = useCallback(() => {
    if (lastQuery.current && !loading) {
      const { cityName, coords } = lastQuery.current
      loadData(cityName, coords)
    }
  }, [loading, loadData])

  const requestLocation = useCallback(() => {
    const id = ++sequence.current
    const initial = !lastQuery.current
    setPhase('locating')
    setError(null)
    setLocationError(null)

    const fail = () => {
      if (id !== sequence.current) return
      if (initial) return loadData(DEFAULT_CITY, null, true)
      // A failed manual retry should leave the selected city in place.
      setPhase(null)
      setLocationError('Location unavailable. Search for a city instead.')
    }

    try {
      if (!navigator.geolocation?.getCurrentPosition) return fail()
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (id !== sequence.current) return
          if (!Number.isFinite(coords?.latitude) || !Number.isFinite(coords?.longitude)) return fail()
          loadData(null, [coords.latitude, coords.longitude], initial)
        },
        fail,
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      )
    } catch {
      fail()
    }
  }, [loadData])

  useEffect(() => {
    // The provider survives route changes. StrictMode replays this effect in development.
    if (sequence.current === 0) requestLocation()
  }, [requestLocation])
  return (
    <WeatherContext.Provider
      value={{
        city,
        weather,
        forecast,
        airQuality,
        loading,
        locating,
        error,
        locationError,
        fahrenheit,
        setFahrenheit,
        temp,
        userProfile,
        updateProfile,
        welcomeMessage,
        setWelcomeMessage,
        setCity: loadData,
        requestLocation,
        refreshWeather,
      }}
    >
      {children}
    </WeatherContext.Provider>
  )
}
