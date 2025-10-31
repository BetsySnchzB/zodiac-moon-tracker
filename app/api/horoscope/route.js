 import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const runtime = 'nodejs';

const FALLBACK = {
  aries: 'Quick sparks and bold energy favor simple wins today.',
  taurus: 'Steady comfort and small joys keep things grounded.',
  gemini: 'Curious chats open easy doors—share and explore.',
  cancer: 'Nurture ties; gentle effort brings warm returns.',
  leo: 'Lead with heart—your glow invites good company.',
  virgo: 'Tidy plans, tidy mind—refine and proceed.',
  libra: 'Balance is your magic; choose harmony first.',
  scorpio: 'Quiet focus pays off—trust your depth.',
  sagittarius: 'Say yes to a small adventure; optimism flows.',
  capricorn: 'Brick by brick—consistency unlocks momentum.',
  aquarius: 'Try the odd idea; originality attracts insight.',
  pisces: 'Follow intuition—soft steps can go far today.',
};

async function handle(req) {
  const { searchParams } = new URL(req.url);
  let sign = searchParams.get('sign');
  let day = searchParams.get('day') || 'today';

  // Also allow JSON body e.g. { "sign": "aries", "day": "today" }
  if (!sign && (req.method === 'POST' || req.method === 'PUT')) {
    try {
      const contentType = req.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const body = await req.json();
        sign = body?.sign || sign;
        day = body?.day || day;
      }
    } catch (_) {
      // ignore body parse errors and continue
    }
  }

  if (!sign) {
    return NextResponse.json({ error: 'Missing sign parameter' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  }

  // Decode if client sent URI-encoded params
  try { sign = decodeURIComponent(sign); } catch { /* ignore */ }
  try { day = decodeURIComponent(day); } catch { /* ignore */ }

  // Normalize inputs for Aztro (expects lowercase sign names)
  sign = String(sign).trim().toLowerCase();
  day = String(day).trim().toLowerCase();

  // Helper: fetch with timeout
  const timedFetch = async (url, options, timeoutMs = 7000) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      return res;
    } finally {
      clearTimeout(id);
    }
  };

  // Attempt 1: POST with x-www-form-urlencoded body to base URL
  const body = new URLSearchParams({ sign, day }).toString();
  const baseUrl = 'https://aztro.sameerkumar.website/';
  const commonHeaders = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': 'ZodiacMoonTracker/1.0 (+https://local)'
  };
  let res = await timedFetch(baseUrl, { method: 'POST', cache: 'no-store', headers: commonHeaders, body });

  // Attempt 2 (fallback): POST but with querystring params as per docs
  if (!res.ok) {
    const url = `https://aztro.sameerkumar.website/?sign=${encodeURIComponent(sign)}&day=${encodeURIComponent(day)}`;
    res = await timedFetch(url, { method: 'POST', cache: 'no-store', headers: { 'User-Agent': commonHeaders['User-Agent'] } });
  }

  if (!res.ok) {
    let detail = '';
    try { detail = await res.text(); } catch { /* ignore */ }
    const fb = FALLBACK[sign] || 'Keep it kind and simple; better vibes roll in soon.';
    return NextResponse.json({ description: fb, source: 'fallback', error: 'Aztro error', detail: detail || `status ${res.status}` }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  }

  const data = await res.json();
  return NextResponse.json(data, { status: 200, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req) {
  try { return await handle(req); }
  catch (e) {
    return NextResponse.json({ error: 'Server error', detail: e?.message || String(e) }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}

export async function GET(req) {
  try { return await handle(req); }
  catch (e) {
    return NextResponse.json({ error: 'Server error', detail: e?.message || String(e) }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
