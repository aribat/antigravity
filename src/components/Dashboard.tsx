'use client';

import React, { useEffect, useState } from 'react';
import StockCard, { StockData } from './StockCard';

export default function Dashboard() {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const res = await fetch('/api/stocks');
        if (!res.ok) throw new Error('Failed to fetch stock data');
        const data = await res.json();
        setStocks(data);
        setError(null);
      } catch (err) {
        setError('Error fetching market data.');
      } finally {
        setLoading(false);
      }
    };

    // Initial fetch
    fetchStocks();

    // Poll every 10 seconds to avoid hitting Finnhub API free tier rate limits (60 calls/min)
    const interval = setInterval(fetchStocks, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-center">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stocks.map((stock) => (
          <StockCard key={stock.symbol} data={stock} />
        ))}
      </div>
    </div>
  );
}
