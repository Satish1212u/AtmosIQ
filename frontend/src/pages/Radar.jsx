import { useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { CloudRain, Cloud, Wind, Thermometer, LocateFixed } from 'lucide-react'
import { useWeather } from '../context/WeatherContext'
import { Choices, Page } from '../components/Page'

const layers = [
  ['precipitation_new', 'Rain', CloudRain],
  ['clouds_new', 'Clouds', Cloud],
  ['temp_new', 'Temperature', Thermometer],
  ['wind_new', 'Wind', Wind],
]
const key = import.meta.env.VITE_OPENWEATHER_API_KEY
function Recenter({ center }) {
  const map = useMap()
  return (
    <button className="recenter" aria-label="Recenter map" onClick={() => map.flyTo(center, 8)}>
      <LocateFixed />
    </button>
  )
}

export default function Radar() {
  const { weather, temp } = useWeather()
  const [layer, setLayer] = useState(layers[0][0])
  const [failed, setFailed] = useState(false)
  const center = weather?.coord ? [weather.coord.lat, weather.coord.lon] : null
  return (
    <Page title="Weather radar" subtitle="Switch layers to explore the weather around you." needsWeather>
      {center ? (
        <div className="pane radar">
          <Choices
            label="Map layer"
            options={layers}
            value={layer}
            onChange={(id) => {
              setLayer(id)
              setFailed(false)
            }}
          />
          <MapContainer key={center.join()} center={center} zoom={8} scrollWheelZoom={false}>
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url={
                'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=' +
                import.meta.env.VITE_CARTO_API_KEY
              }
            />
            {key && (
              <TileLayer
                key={layer}
                opacity={0.8}
                eventHandlers={{ tileerror: () => setFailed(true) }}
                attribution='&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
                url={'https://tile.openweathermap.org/map/' + layer + '/{z}/{x}/{y}.png?appid=' + key}
              />
            )}
            <CircleMarker
              center={center}
              radius={9}
              pathOptions={{ color: 'white', fillColor: '#1464ec', fillOpacity: 1 }}
            >
              <Popup>
                {weather.name} · {temp(weather.main.temp)} · {weather.weather[0].description}
              </Popup>
            </CircleMarker>
            <Recenter center={center} />
          </MapContainer>
          {(failed || !key) && (
            <p role="status">Some weather tiles are unavailable. The base map is still visible.</p>
          )}
        </div>
      ) : (
        <div className="pane">
          Radar requires live coordinates. Search for a city or use your location to try again.
        </div>
      )}
    </Page>
  )
}
