import React, { useEffect, useState } from 'react'
import { PrayerTimes, Coordinates, CalculationMethod } from 'adhan'
import { bearingToKaaba } from './utils'

type Times = {
  fajr: Date
  sunrise: Date
  dhuhr: Date
  asr: Date
  maghrib: Date
  isha: Date
} | null

export default function App() {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null)
  const [times, setTimes] = useState<Times>(null)
  const [error, setError] = useState<string | null>(null)
  const [qiblaDeg, setQiblaDeg] = useState<number | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by this browser')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude })
      },
      (err) => setError(err.message)
    )
  }, [])

  useEffect(() => {
    if (!coords) return
    const coordinates = new Coordinates(coords.lat, coords.lon)
    const params = CalculationMethod.MuslimWorldLeague()
    const pt = new PrayerTimes(coordinates, new Date(), params)
    setTimes({
      fajr: pt.fajr,
      sunrise: pt.sunrise,
      dhuhr: pt.dhuhr,
      asr: pt.asr,
      maghrib: pt.maghrib,
      isha: pt.isha,
    })
    setQiblaDeg(bearingToKaaba(coords.lat, coords.lon))
  }, [coords])

  const fmt = (d?: Date | null) => (d ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--')

  return (
    <div className="app">
      <header>
        <h1>Islamic Prayer App</h1>
      </header>
      <main>
        {error && <div className="error">{error}</div>}
        {!coords && !error && <div>Locating you…</div>}

        {coords && times && (
          <>
            <section className="times">
              <h2>Prayer Times</h2>
              <ul>
                <li><strong>Fajr:</strong> {fmt(times.fajr)}</li>
                <li><strong>Sunrise:</strong> {fmt(times.sunrise)}</li>
                <li><strong>Dhuhr:</strong> {fmt(times.dhuhr)}</li>
                <li><strong>Asr:</strong> {fmt(times.asr)}</li>
                <li><strong>Maghrib:</strong> {fmt(times.maghrib)}</li>
                <li><strong>Isha:</strong> {fmt(times.isha)}</li>
              </ul>
            </section>

            <section className="qibla">
              <h2>Qibla</h2>
              <div>Direction: {qiblaDeg?.toFixed(1)}° from North</div>
              <div className="qibla-compass" aria-hidden>
                <div className="needle" style={{ transform: `rotate(${qiblaDeg ?? 0}deg)` }} />
                <div className="compass-label">N</div>
              </div>
            </section>
          </>
        )}
      </main>
      <footer>
        <small>Uses device location. Calculation method: Muslim World League.</small>
      </footer>
    </div>
  )
}
