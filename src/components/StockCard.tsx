import React from 'react';

export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  isUp: boolean;
}

interface StockCardProps {
  data: StockData;
}

export default function StockCard({ data }: StockCardProps) {
  const isPositive = data.isUp;

  return (
    <div className={`p-6 rounded-2xl shadow-lg border transition-all duration-300 hover:shadow-xl bg-white/5 backdrop-blur-md ${isPositive ? 'border-green-500/30' : 'border-red-500/30'}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            {data.symbol}
          </h2>
          <p className="text-sm text-gray-400 font-medium">{data.name}</p>
        </div>
        <div className={`flex items-center justify-center p-2 rounded-full ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
          {isPositive ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>
          )}
        </div>
      </div>
      
      <div className="flex items-baseline space-x-2">
        <span className="text-4xl font-extrabold text-white">
          ${data.price.toFixed(2)}
        </span>
      </div>
      
      <div className="mt-2 text-sm font-semibold flex items-center space-x-1">
        <span className={isPositive ? 'text-green-400' : 'text-red-400'}>
          {isPositive ? '+' : ''}{data.change.toFixed(2)} ({data.changePercent.toFixed(2)}%)
        </span>
        <span className="text-gray-500">Today</span>
      </div>
    </div>
  );
}
