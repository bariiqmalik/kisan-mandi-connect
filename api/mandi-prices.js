/**
 * Vercel Serverless Function: /api/mandi-prices
 * Proxies official Government of India Agmarknet daily mandi prices from OGD Platform India (data.gov.in)
 * Resource ID: 9ef84268-d588-465a-a308-a864a43d0070
 * "Current Daily Price of Various Commodities from Various Markets (Mandi)"
 *
 * Auth priority:
 * 1. User-supplied header `x-data-gov-key` (never logged or cached publicly)
 * 2. Server env var `process.env.DATA_GOV_IN_API_KEY` (edge-cached 30 min)
 */

const RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';
const BASE_URL = `https://api.data.gov.in/resource/${RESOURCE_ID}`;

const COMMODITY_MAP = {
  onion: 'ONION',
  tomato: 'TOMATO',
  potato: 'POTATO',
  soyabean: 'SOYBEAN',
  soybean: 'SOYBEAN',
  wheat: 'WHEAT',
  cotton: 'COTTON',
  'cotton(kapas)': 'COTTON',
};

function mapCommodity(raw) {
  const clean = String(raw || '').trim().toLowerCase();
  if (COMMODITY_MAP[clean]) return COMMODITY_MAP[clean];
  if (clean.includes('onion')) return 'ONION';
  if (clean.includes('tomato')) return 'TOMATO';
  if (clean.includes('potato')) return 'POTATO';
  if (clean.includes('soya') || clean.includes('soybean')) return 'SOYBEAN';
  if (clean.includes('wheat')) return 'WHEAT';
  if (clean.includes('cotton') || clean.includes('kapas')) return 'COTTON';
  return null;
}

function num(v) {
  const n = Number.parseFloat(String(v ?? '').replace(/,/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const userKey = String(req.headers['x-data-gov-key'] || '').trim();
  const envKey = String(process.env.DATA_GOV_IN_API_KEY || '').trim();
  const apiKey = userKey || envKey;

  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        mode: 'benchmark',
        connected: false,
        source: 'GoI MSP 2026-27 (desagri.gov.in) & Agmarknet Dec 2026 Benchmarks',
        datasetUrl: `https://data.gov.in/resource/${RESOURCE_ID}`,
        message: 'No data.gov.in API key configured. Serving cited Dec 2026 benchmark prices. Add a free key via Connect Live API or set DATA_GOV_IN_API_KEY on Vercel.',
        records: [],
      })
    );
    return;
  }

  // Only allow safe query parameters
  const q = req.query || {};
  const stateFilter = String(q.state || '').trim().slice(0, 60);
  const commodityFilter = String(q.commodity || '').trim().slice(0, 40);
  const limit = Math.min(1000, Math.max(50, Number.parseInt(q.limit || '500', 10) || 500));

  const params = new URLSearchParams({
    'api-key': apiKey,
    format: 'json',
    limit: String(limit),
  });
  if (stateFilter) params.set('filters[state.keyword]', stateFilter);
  if (commodityFilter) params.set('filters[commodity]', commodityFilter);

  try {
    const upstream = await fetch(`${BASE_URL}?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    });

    if (!upstream.ok) {
      res.setHeader('Cache-Control', 'no-store');
      res.statusCode = upstream.status === 401 || upstream.status === 403 ? 401 : 502;
      res.end(
        JSON.stringify({
          mode: 'benchmark',
          connected: false,
          error:
            upstream.status === 401 || upstream.status === 403
              ? 'Invalid or unauthorized data.gov.in API key.'
              : `Upstream data.gov.in returned HTTP ${upstream.status}.`,
          records: [],
        })
      );
      return;
    }

    const payload = await upstream.json();
    const rawRecords = Array.isArray(payload.records) ? payload.records : [];
    const normalized = [];
    let latestDate = '';

    for (const r of rawRecords) {
      const cropKey = mapCommodity(r.commodity);
      const modalPrice = num(r.modal_price);
      if (!cropKey || !modalPrice) continue;
      const arrivalDate = String(r.arrival_date || '').trim();
      if (arrivalDate && arrivalDate > latestDate) latestDate = arrivalDate;
      normalized.push({
        state: String(r.state || '').trim(),
        district: String(r.district || '').trim(),
        market: String(r.market || '').trim(),
        cropKey,
        commodity: String(r.commodity || '').trim(),
        variety: String(r.variety || '').trim(),
        grade: String(r.grade || '').trim(),
        minPrice: num(r.min_price) || modalPrice,
        maxPrice: num(r.max_price) || modalPrice,
        modalPrice,
        arrivalDate,
      });
    }

    if (userKey) {
      res.setHeader('Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    }

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        mode: 'live-agmarknet',
        connected: true,
        source: 'Agmarknet via OGD Platform India (data.gov.in)',
        datasetUrl: `https://data.gov.in/resource/${RESOURCE_ID}`,
        arrivalDate: latestDate || payload.updated_date || null,
        totalAvailable: Number(payload.total || rawRecords.length),
        fetchedCount: rawRecords.length,
        matchedCount: normalized.length,
        records: normalized,
      })
    );
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 502;
    res.end(
      JSON.stringify({
        mode: 'benchmark',
        connected: false,
        error: 'Unable to reach data.gov.in right now. Falling back to cited Dec 2026 benchmarks.',
        records: [],
      })
    );
  }
};
