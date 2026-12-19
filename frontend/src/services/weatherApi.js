import axios from 'axios'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const BASE_URL = 'https://api.openweathermap.org/data/2.5'

// Fallback mock data
export const MOCK_WEATHER = {
  sample: true,
  timezone: -18000,
  visibility: 10000,
  main: { temp: 24, feels_like: 25, temp_min: 17, temp_max: 26, humidity: 65, pressure: 1012 },
  weather: [
    {
      main: 'Clouds',
      description: 'partly cloudy',
      icon: '02d',
    },
  ],
  wind: { speed: 4.5 },
  name: 'New York',
  sys: {
    country: 'US',
    sunrise: 1680000000,
    sunset: 1680050000,
  },
}

export function sampleForecast() {
  const start = Math.floor(Date.now() / 10800000) * 10800
  const icons = ['02d', '01d', '03d', '10d', '04d', '02d', '01d', '02d']
  return {
    list: Array.from({ length: 40 }, (_, i) => {
      const dt = start + (i + 1) * 10800
      const temp = 21 + 4 * Math.cos((i * Math.PI) / 4) - Math.floor(i / 12)
      const icon = icons[(i + Math.floor(i / 8)) % 8]
      return {
        dt,
        dt_txt: new Date(dt * 1000).toISOString(),
        main: { temp },
        pop: icon === '10d' ? 0.6 : (i % 3) / 10,
        weather: [{ icon, main: icon === '10d' ? 'Rain' : icon === '01d' ? 'Clear' : 'Clouds' }],
      }
    }),
  }
}

// WEATHER (Direct OpenWeather API)
export const fetchWeather = async (city) => {
  if (!API_KEY) {
    console.warn('No OpenWeather API key found. Using mock data.')
    return city === 'New York' ? MOCK_WEATHER : { ...MOCK_WEATHER, sys: {}, timezone: 0, name: city }
  }

  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      timeout: 9000,
      params: {
        q: city,
        appid: API_KEY,
        units: 'metric',
      },
    })
    return response.data
  } catch (error) {
    console.error('Error fetching weather:', error)
    throw error
  }
}

// FORECAST (Direct OpenWeather API)
export const fetchForecast = async (city) => {
  if (!API_KEY) {
    return sampleForecast()
  }

  try {
    const response = await axios.get(`${BASE_URL}/forecast`, {
      timeout: 9000,
      params: {
        q: city,
        appid: API_KEY,
        units: 'metric',
      },
    })
    return response.data
  } catch (error) {
    console.error('Error fetching forecast:', error)
    throw error
  }
}

// WEATHER BY LOCATION (Direct OpenWeather API)
export const fetchWeatherByLocation = async (lat, lon) => {
  if (!API_KEY) {
    return { ...MOCK_WEATHER, sys: {}, timezone: 0, name: 'Current Location' }
  }

  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      timeout: 9000,
      params: {
        lat,
        lon,
        appid: API_KEY,
        units: 'metric',
      },
    })
    return response.data
  } catch (error) {
    console.error('Error fetching weather by location:', error)
    throw error
  }
}

// FORECAST BY LOCATION (Direct OpenWeather API)
export const fetchForecastByLocation = async (lat, lon) => {
  if (!API_KEY) {
    return sampleForecast()
  }

  try {
    const response = await axios.get(`${BASE_URL}/forecast`, {
      timeout: 9000,
      params: {
        lat,
        lon,
        appid: API_KEY,
        units: 'metric',
      },
    })
    return response.data
  } catch (error) {
    console.error('Error fetching forecast by location:', error)
    throw error
  }
}

// AIR QUALITY (Direct OpenWeather API)
export const fetchAirQuality = async (lat, lon) => {
  if (!API_KEY) {
    return {
      list: [
        {
          main: { aqi: 2 },
          components: {
            pm2_5: 12,
            pm10: 20,
            co: 200,
            no2: 15,
          },
        },
      ],
    }
  }

  try {
    const response = await axios.get(`${BASE_URL}/air_pollution`, {
      timeout: 9000,
      params: {
        lat,
        lon,
        appid: API_KEY,
      },
    })
    return response.data
  } catch (error) {
    console.error('Error fetching AQI:', error)
    throw error
  }
}
