import { NextResponse } from 'next/server';

const API_KEY = process.env.FINNHUB_API_KEY;
const BASE_URL = 'https://finnhub.io/api/v1';

async function fetchStockQuote(symbol: string, name: string) {
  if (!API_KEY || API_KEY === 'your_finnhub_api_key_here') {
     console.warn(`No valid Finnhub API key found for ${symbol}. Falling back to mock data.`);
     return {
        symbol,
        name,
        price: symbol === 'NVDA' ? 900.00 : 420.00,
        change: 0.00,
        changePercent: 0.00,
        isUp: true
     };
  }

  try {
    const res = await fetch(`${BASE_URL}/quote?symbol=${symbol}&token=${API_KEY}`, {
      // Finnhub allows 60 calls/min on free tier, Dashboard polls every 3s (20 calls/min per stock). 
      // We don't cache aggressively on the server so the client gets real-time data
      cache: 'no-store' 
    });

    if (!res.ok) {
       console.error(`Finnhub API error for ${symbol}: ${res.statusText}`);
       throw new Error(`Failed to fetch ${symbol}`);
    }

    const data = await res.json();
    
    // Finnhub Quote structure: 
    // c: Current price, d: Change, dp: Percent change
    const price = data.c || 0;
    const change = data.d || 0;
    const changePercent = data.dp || 0;

    return {
      symbol,
      name,
      price: Number(price.toFixed(2)),
      change: Number(change.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2)),
      isUp: change >= 0
    };
  } catch (err) {
    console.error(`Error fetching quote for ${symbol}:`, err);
    throw err;
  }
}

export async function GET() {
  try {
    // Fetch both quotes concurrently
    const [nvdaData, msftData] = await Promise.all([
      fetchStockQuote('NVDA', 'NVIDIA Corporation'),
      fetchStockQuote('MSFT', 'Microsoft Corporation')
    ]);

    return NextResponse.json([nvdaData, msftData]);
  } catch (error) {
     return NextResponse.json(
        { error: 'Failed to fetch real-time market data due to API limits or errors.' },
        { status: 500 }
     );
  }
}
