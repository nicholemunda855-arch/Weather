# WeatherNow

Single‑page web app that lets you search any city worldwide and view current conditions plus a short 5‑item forecast using the OpenWeather API.

## Features
- City search with recent-history chips (stored in `localStorage`) for quick reuse and removal.
- Temperature unit toggle (°C/°F) that updates current, feels-like, highs/lows, and forecast values.
- Real-time local time display for the searched city’s timezone.
- Dynamic backgrounds that adapt to clear, cloudy, rainy, and night conditions.
- Loading and error states with clear feedback when a city is not found.

## Getting Started
1) Open `index.html` in a modern browser (no build step required).  
2) Ensure internet access so API calls to OpenWeather can succeed.

## Configuration
- API key: The app references an OpenWeather key defined in `main.js` (`api.key`). Replace it with your own key to avoid rate limits or revocation.
- Assets: The UI references `bg.jpg` for the background and favicon assets in `/favicon_io/`. Make sure those files remain available or adjust paths as needed.

## Usage Tips
- Press Enter in the search box or click the search icon to fetch weather.
- Click a recent-search chip to rerun that query or the ✕ to remove it.
- Use the °C/°F toggle to switch units; the forecast updates automatically.

## Tech Stack
- HTML, CSS, and vanilla JavaScript.
- External service: [OpenWeather API](https://openweathermap.org/api) for current weather and forecast data.

## Notes
- All state is client-side; no backend or build tools are required.
- Local time uses the timezone offset from the API response and refreshes every minute.

