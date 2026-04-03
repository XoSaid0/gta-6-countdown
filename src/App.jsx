import { useState, useEffect, useRef } from 'react';
import DarkVeil from './DarkVeil';
import './App.css';

// GTA 6 release: November 19, 2026 12:00 AM
const RELEASE_DATE = new Date('2026-11-19T00:00:00').getTime();

export default function App() {
  const offsetRef = useRef(0); // ms difference between internet time and local clock
  const [seconds, setSeconds] = useState(null);

  useEffect(() => {
    let intervalId = null;

    const startTicking = () => {
      const tick = () => {
        const diff = RELEASE_DATE - (Date.now() + offsetRef.current);
        setSeconds(Math.max(0, Math.floor(diff / 1000)));
      };
      tick(); // set immediately, don't wait 1s
      intervalId = setInterval(tick, 1000);
    };

    // Sync with internet time, then start ticking
    fetch('https://worldtimeapi.org/api/ip')
      .then(r => r.json())
      .then(data => {
        const internetNow = new Date(data.datetime).getTime();
        offsetRef.current = internetNow - Date.now();
      })
      .catch(() => {
        // Fall back to local clock silently
      })
      .finally(() => {
        startTicking();
      });

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="page">
      <div className="bg">
        <DarkVeil speed={0.5} />
      </div>
      <div className="content">
        <p className="label">GTA VI drops in</p>
        <div className="counter">
          {seconds === null ? '...' : seconds.toLocaleString()}
        </div>
        <p className="unit">seconds</p>
      </div>
    </div>
  );
}
