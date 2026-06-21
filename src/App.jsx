import { useState } from "react";
import "./index.css";

import night1 from "./assets/weather/night1.jpg";
import night2 from "./assets/weather/night2.jpg";
import night3 from "./assets/weather/night3.jpg";

import sunny1 from "./assets/weather/sunny1.jpg";
import sunny2 from "./assets/weather/sunny2.jpg";
import sunny3 from "./assets/weather/sunny3.jpg";

import cloudy1 from "./assets/weather/cloudy1.jpg";
import cloudy2 from "./assets/weather/cloudy2.jpg";
import cloudy3 from "./assets/weather/cloudy3.jpg";

import rainy1 from "./assets/weather/rainy1.jpg";
import rainy2 from "./assets/weather/rainy2.jpg";
import rainy3 from "./assets/weather/rainy3.jpg";

import snowy1 from "./assets/weather/snowy1.jpg";
import snowy2 from "./assets/weather/snowy2.jpg";
import snowy3 from "./assets/weather/snowy3.jpg";

import storm1 from "./assets/weather/storm1.jpg";
import storm2 from "./assets/weather/storm2.jpg";
import storm3 from "./assets/weather/storm3.jpg";

const API_KEY = import.meta.env.VITE_API_KEY;

// Each condition now maps to a POOL of photos, not just one
const imagePool = {
  Clear: [sunny1, sunny2, sunny3],
  Clouds: [cloudy1, cloudy2, cloudy3],
  Rain: [rainy1, rainy2, rainy3],
  Drizzle: [rainy1, rainy2, rainy3],
  Thunderstorm: [storm1, storm2, storm3],
  Snow: [snowy1, snowy2, snowy3],
  default: [night1, night2, night3],
};

// Picks a random photo from the matching pool
function getRandomImage(condition) {
  const pool = imagePool[condition] || imagePool.default;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

function getWeatherEmoji(condition) {
  const map = {
    Clear: "☀️",
    Clouds: "⛅",
    Rain: "🌧️",
    Drizzle: "🌦️",
    Thunderstorm: "⛈️",
    Snow: "❄️",
    Mist: "🌫️",
    Fog: "🌫️",
    Haze: "🌫️",
  };
  return map[condition] || "🌍";
}

function FlyingIcons({ emoji }) {
  return (
    <div className="flying-icons">
      {Array.from({ length: 8 }).map((_, i) => (
        <span
          key={i}
          className="flying-icon"
          style={{
            top: i * 11 + "%",
            animationDuration: 2 + (i % 3) + "s",
            animationDelay: i * 0.3 + "s",
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [bgImage, setBgImage] = useState(getRandomImage("default"));

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;

    setError("");
    setWeather(null);

    try {
      const res = await fetch(
        "https://api.openweathermap.org/data/2.5/weather?q=" +
          city +
          "&units=metric&appid=" +
          API_KEY,
      );

      if (!res.ok) {
        throw new Error("City not found");
      }

      const data = await res.json();
      setWeather(data);

      // Pick a fresh random image every time a search succeeds
      const newCondition = data.weather[0].main;
      setBgImage(getRandomImage(newCondition));
    } catch (err) {
      setError("Couldn't find that city. Try again.");
    }
  };

  const condition = weather?.weather[0]?.main;
  const emoji = condition ? getWeatherEmoji(condition) : null;

  return (
    <main className="app" style={{ backgroundImage: "url(" + bgImage + ")" }}>
      <div className="overlay" />

      {emoji && <FlyingIcons emoji={emoji} />}

      <div className="content">
        <h1>Weather Now</h1>

        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Enter a city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        {weather && (
          <div className="result fade-in">
            <div className="emoji">{emoji}</div>
            <h2>
              {weather.name}, {weather.sys.country}
            </h2>
            <p className="temp">{Math.round(weather.main.temp)}°C</p>
            <p className="description">{weather.weather[0].description}</p>
            <p className="extra">
              Feels like {Math.round(weather.main.feels_like)}°C · Humidity{" "}
              {weather.main.humidity}%
            </p>
          </div>
        )}

        {error && <p className="error fade-in">{error}</p>}
      </div>
    </main>
  );
}
