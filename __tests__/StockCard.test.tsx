import React from 'react';
import { render, screen } from '@testing-library/react';
import StockCard from '../src/components/StockCard';

describe('StockCard Component', () => {
  const positiveData = {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    price: 900.50,
    change: 12.30,
    changePercent: 1.38,
    isUp: true
  };

  const negativeData = {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 420.75,
    change: -2.15,
    changePercent: -0.51,
    isUp: false
  };

  it('renders correctly with positive data', () => {
    render(<StockCard data={positiveData} />);
    
    expect(screen.getByText('NVDA')).toBeInTheDocument();
    expect(screen.getByText('NVIDIA Corporation')).toBeInTheDocument();
    expect(screen.getByText('$900.50')).toBeInTheDocument();
    expect(screen.getByText('+12.30 (1.38%)')).toBeInTheDocument();
  });

  it('renders correctly with negative data', () => {
    render(<StockCard data={negativeData} />);
    
    expect(screen.getByText('MSFT')).toBeInTheDocument();
    expect(screen.getByText('Microsoft Corporation')).toBeInTheDocument();
    expect(screen.getByText('$420.75')).toBeInTheDocument();
    // Verify that the negative values are correctly displayed
    expect(screen.getByText('-2.15 (-0.51%)')).toBeInTheDocument();
  });
});
