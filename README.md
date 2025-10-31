# Zodiac & Moon Tracker

A simple Next.js + React + Tailwind CSS app that lets you:

- Select your zodiac sign and enter a city name.
- Fetch today’s moon phase for that city using WeatherAPI Astronomy API.
- See a fun compatibility message (local data) for your sign.
- Optional: fetch a short horoscope using the Aztro API.

## Quick Start

1. Install Node.js 18+ (includes npm). Verify:

```bash
node -v
npm -v
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:

- Copy `.env.local.example` to `.env.local` and set your WeatherAPI key.

```bash
cp .env.local.example .env.local
# Edit .env.local and replace YOUR_API_KEY_HERE
```

Get a free WeatherAPI key at: https://www.weatherapi.com/

4. Run the dev server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Project Structure

- `app/page.js` — main UI with sign dropdown, city input, and results rendering.
- `app/api/horoscope/route.js` — optional Aztro proxy endpoint (POST) to avoid CORS issues.
- `lib/compatibility.js` — signs, emojis, and local compatibility blurbs.
- `lib/moonEmoji.js` — maps WeatherAPI moon phase string to an emoji.
- `app/globals.css`, `tailwind.config.js` — Tailwind setup with a starry/night gradient aesthetic.

## Environment Variables

- `NEXT_PUBLIC_WEATHER_API_KEY` — WeatherAPI key used on the client to fetch astronomy data.

## API Endpoints Used

- WeatherAPI Astronomy (GET):
  `https://api.weatherapi.com/v1/astronomy.json?key=YOUR_API_KEY&q=CITY_NAME`

- Aztro Horoscope (POST):
  `https://aztro.sameerkumar.website/?sign=aries&day=today`

Note: Aztro is optional; click "Optional: Horoscope" to fetch via `/api/horoscope`.

## Notes

- This app is for fun and entertainment only.
- If you encounter network issues, ensure you have a valid API key and network access.
