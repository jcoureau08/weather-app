import React, { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [query, setQuery] = useState("New York, US");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ⚠️ Hardcoded API key for testing
  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;


  const fetchWeather = async () => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setError("Please enter a city name");
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);

    try {
      // 1️⃣ Geocode city -> lat/lon
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
          trimmedQuery
        )}&limit=1&appid=${API_KEY}`
      );
      const geoData = await geoRes.json();
      console.log("Geocoding API:", geoData);

      if (!geoData || geoData.length === 0) {
        setError("Location not found. Check spelling or try another city.");
        setLoading(false);
        return;
      }

      const location = geoData[0];
      const lat = location.lat;
      const lon = location.lon;
      const name = location.name;
      const country = location.country;

      // 2️⃣ Current weather
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${API_KEY}`
      );
      const weatherData = await weatherRes.json();
      if (!weatherData || !weatherData.weather) {
        setError("Weather data not available");
        setLoading(false);
        return;
      }
      setWeather({ ...weatherData, name, country });

      // 3️⃣ Forecast (One Call API)
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly,alerts&units=imperial&appid=${API_KEY}`
      );
      const forecastData = await forecastRes.json();

      if (forecastData.daily) {
        setForecast(forecastData.daily.slice(1, 6)); // 5-day forecast
      }
    } catch (err) {
      console.error(err);
      setError("Error fetching weather: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="app">
      <div className="container">
        <h1>Weather App</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchWeather();
          }}
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter city, state, or zip..."
          />
          <button type="submit">Search</button>
        </form>

        {loading && <p>Loading...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        {weather && (
          <div className="weather-card">
            <h2>
              {weather.name}, {weather.country}
            </h2>
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
              alt={weather.weather[0].description}
            />
            <p>{Math.round(weather.main.temp)}°F</p>
            <p>{weather.weather[0].description}</p>
          </div>
        )}

        {forecast.length > 0 && (
          <div className="forecast">
            {forecast.map((day, idx) => (
              <div key={idx}>
                <p>
                  {new Date(day.dt * 1000).toLocaleDateString("en-US", {
                    weekday: "short",
                  })}
                </p>
                <img
                  src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                  alt={day.weather[0].description}
                />
                <p>{Math.round(day.temp.day)}°F</p>
                <p>{day.weather[0].description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
