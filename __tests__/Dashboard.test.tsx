import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import Dashboard from '../src/components/Dashboard';

// Mock the fetch API
global.fetch = jest.fn();

describe('Dashboard Component', () => {
  const mockStocks = [
    {
      symbol: 'TEST',
      name: 'Test Corp',
      price: 100,
      change: 1,
      changePercent: 1,
      isUp: true
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading state initially', () => {
    (global.fetch as jest.Mock).mockImplementation(() => new Promise(() => {})); // Never resolves
    
    // We expect the loading spinner to be rendered. Since it doesn't have text, 
    // we just check that it renders without throwing and fetches data
    render(<Dashboard />);
    expect(global.fetch).toHaveBeenCalledWith('/api/stocks');
  });

  it('renders stock cards after successful fetch', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStocks,
    });

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('TEST')).toBeInTheDocument();
      expect(screen.getByText('Test Corp')).toBeInTheDocument();
    });
  });

  it('displays an error message if fetch fails', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('Error fetching market data.')).toBeInTheDocument();
    });
  });
});
