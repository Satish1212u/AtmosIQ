import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import {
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
  const [loading, setLoading] = useState(false)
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
  const loadData = useCallback(async (cityName, coords, initial = false) => {
    const id = ++sequence.current
    setLoading(true)
    setError(null)
    setLocationError(null)
    try {
      const current = coords ? await fetchWeatherByLocation(...coords) : await fetchWeather(cityName)
      const [future, air] = await Promise.all([
        coords ? fetchForecastByLocation(...coords) : fetchForecast(cityName),
        current.coord ? fetchAirQuality(current.coord.lat, current.coord.lon).catch(() => null) : null,
      ])
      if (id !== sequence.current) return
      setWeather(current)
      setForecast(future)
      setAirQuality(air)
      setCity(current.name)
    } catch {
      if (id !== sequence.current) return
      if (initial) {
        setWeather(MOCK_WEATHER)
        setCity(MOCK_WEATHER.name)
        setForecast(sampleForecast())
      } else {
        setError('Weather unavailable. Check the city or try again.')
      }
    } finally {
      if (id === sequence.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => loadData('New York', null, true), 0)
    return () => clearTimeout(timer)
  }, [loadData])

  const requestLocation = () => {
    const id = ++sequence.current
    setLoading(true)
    setError(null)
    setLocationError(null)
    const fail = () => {
      if (id !== sequence.current) return
      setLoading(false)
      setLocationError('Location unavailable. Search for a city instead.')
    }
    if (!navigator.geolocation) return fail()
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id === sequence.current) loadData(null, [coords.latitude, coords.longitude])
      },
      fail,
      { timeout: 10000 },
    )
  }
  return (
    <WeatherContext.Provider
      value={{
        city,
        weather,
        forecast,
        airQuality,
        loading,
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
      }}
    >
      {children}
    </WeatherContext.Provider>
  )
}
