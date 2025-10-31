"use client";
import { useState } from "react";
import { SIGNS, SIGN_EMOJI, COMPATIBILITY } from "@/lib/compatibility";
import { moonEmoji } from "@/lib/moonEmoji";

export default function HomePage() {
  const [sign, setSign] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [horoscope, setHoroscope] = useState(null);

  const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY;

  async function fetchMoonPhase() {
    if (!apiKey) {
      throw new Error("Missing WeatherAPI key. Set NEXT_PUBLIC_WEATHER_API_KEY in .env.local");
    }
    const url = `https://api.weatherapi.com/v1/astronomy.json?key=${apiKey}&q=${encodeURIComponent(city)}`;
    const res = await fetch(url);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`WeatherAPI error: ${res.status} ${text}`);
    }
    const data = await res.json();
    const phase = data?.astronomy?.astro?.moon_phase || "Unknown";
    const loc = data?.location?.name || city;
    return { phase, location: loc };
  }

  async function onCheck() {
    setError("");
    setHoroscope(null);
    if (!sign || !city) {
      setError("Please select a zodiac sign and enter a city.");
      return;
    }
    setLoading(true);
    try {
      const { phase, location } = await fetchMoonPhase();
      const today = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
      const compMessage = COMPATIBILITY[sign] || "Trust your instincts and keep it kind.";
      setResult({ location, date: today, phase, compMessage });
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchHoroscope() {
    if (!sign) return;
    setHoroscope("loading");
    try {
      // Proxy via Next API to avoid potential CORS; falls back to direct if needed.
      const safeSign = encodeURIComponent(String(sign).toLowerCase());
      const res = await fetch(`/api/horoscope?sign=${safeSign}&day=today`, {
        method: 'POST',
      });
      if (!res.ok) {
        // Try to surface a helpful message from the API response
        let msg = 'Failed to fetch horoscope';
        try {
          const maybeJson = await res.json();
          if (maybeJson?.error || maybeJson?.detail) {
            msg = [maybeJson.error, maybeJson.detail].filter(Boolean).join(': ');
          }
        } catch (_) {
          try {
            const txt = await res.text();
            if (txt) msg = `${msg}. ${txt}`;
          } catch (_) {}
        }
        throw new Error(msg);
      }
      const data = await res.json();
      setHoroscope(data.description || "No horoscope available.");
    } catch (e) {
      setHoroscope(e?.message || "Could not load horoscope right now.");
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-10 sm:py-16">
      <header className="text-center mb-8 sm:mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Zodiac <span className="text-indigo-300">&</span> Moon Tracker</h1>
        <p className="mt-3 text-indigo-200/80">Check today’s moon phase by city and a quick vibe for your sign.</p>
      </header>

      <section className="bg-white/10 backdrop-blur rounded-2xl p-5 sm:p-6 ring-1 ring-white/10 shadow-glow">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className="block text-sm text-indigo-200/80 mb-2">Zodiac Sign</label>
            <select
              value={sign}
              onChange={(e) => setSign(e.target.value)}
              className="w-full bg-white/90 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              <option value="">Select your sign</option>
              {SIGNS.map((s) => (
                <option key={s} value={s}>
                  {SIGN_EMOJI[s]} {s}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm text-indigo-200/80 mb-2">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Miami, FL or Paris"
              className="w-full bg-white/90 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onCheck}
            disabled={loading}
            className="flex-1 bg-indigo-500 hover:bg-indigo-600 active:bg-indigo-700 disabled:opacity-60 transition text-white font-semibold px-4 py-3 rounded-xl"
          >
            {loading ? "Checking..." : "Check My Vibe"}
          </button>
          <button
            onClick={fetchHoroscope}
            disabled={!sign || loading}
            className="sm:w-48 bg-white/80 text-gray-900 hover:bg-white transition font-medium px-4 py-3 rounded-xl"
          >
            Optional: Horoscope
          </button>
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-300">{error}</p>
        )}
      </section>

      {result && (
        <section className="mt-8">
          <div className="bg-white/10 backdrop-blur rounded-2xl p-5 sm:p-6 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold">Today</h2>
              <span className="text-sm text-indigo-200/80">{result.date}</span>
            </div>
            <div className="mt-3"> 
              <p className="text-indigo-100"><span className="font-semibold">City:</span> {result.location}</p>
              <p className="mt-1 text-indigo-100 flex items-center gap-2">
                <span className="text-2xl" aria-hidden>{moonEmoji(result.phase)}</span>
                <span><span className="font-semibold">Moon Phase:</span> {result.phase}</span>
              </p>
            </div>

            <div className="mt-5 rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
              <p className="text-sm text-indigo-200/80 mb-1">Compatibility Message</p>
              <p className="text-indigo-50">
                <span className="mr-2 text-xl" aria-hidden>{SIGN_EMOJI[sign]}</span>
                {result.compMessage}
              </p>
            </div>

            {horoscope && (
              <div className="mt-4 rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                <p className="text-sm text-indigo-200/80 mb-1">Horoscope</p>
                <p className="text-indigo-50">{horoscope === 'loading' ? 'Loading...' : horoscope}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <footer className="mt-10 text-center text-xs text-indigo-300/80">For fun and entertainment only ✨</footer>
    </main>
  );
}
