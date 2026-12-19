import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { WeatherProvider } from './context/WeatherContext'
import './sky.css'
import './workspace.css'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Assistant = lazy(() => import('./pages/Assistant'))
const TravelChecker = lazy(() => import('./pages/Travel'))
const HealthAQI = lazy(() => import('./pages/HealthAQI'))

const RadarMap = lazy(() => import('./pages/Radar'))
const Planner = lazy(() => import('./pages/Planner'))
const Community = lazy(() => import('./pages/Community'))

function Site() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className={home ? 'sky-home' : 'sky-inner'}>
      <Navbar />

      <Suspense
        fallback={
          <div className="min-h-screen p-12 text-center text-white" role="status">
            Loading…
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/travel" element={<TravelChecker />} />
          <Route path="/health" element={<HealthAQI />} />
          <Route path="/radar" element={<RadarMap />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/community" element={<Community />} />
        </Routes>
      </Suspense>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <WeatherProvider>
      <Router>
        <Site />
      </Router>
    </WeatherProvider>
  )
}

export default App
