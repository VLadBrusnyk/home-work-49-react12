import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import UserProfile from './UserProfile';

// Mock user data
const mockUser = {
  id: 1,
  name: 'Leanne Graham',
  email: 'Sincere@april.biz',
  phone: '1-770-736-8031 x56442',
  website: 'hildegard.org',
  company: {
    name: 'Romaguera-Crona'
  },
  address: {
    city: 'Gwenborough'
  }
};

describe('UserProfile', () => {
  beforeEach(() => {
    // Reset fetch mock before each test
    vi.resetAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should display loading indicator while fetching data', () => {
    // Mock fetch to return a pending promise
    global.fetch = vi.fn(() => new Promise(() => {}));

    render(<UserProfile />);

    expect(screen.getByTestId('loading')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should display user data after successful fetch', async () => {
    // Mock successful fetch response
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockUser)
      })
    );

    render(<UserProfile />);

    // Wait for loading to finish and user data to appear
    await waitFor(() => {
      expect(screen.getByTestId('user-profile')).toBeInTheDocument();
    });

    // Verify user data is displayed correctly
    expect(screen.getByText(mockUser.name)).toBeInTheDocument();
    expect(screen.getByText(mockUser.email)).toBeInTheDocument();
    expect(screen.getByText(mockUser.phone)).toBeInTheDocument();
    expect(screen.getByText(mockUser.website)).toBeInTheDocument();
    expect(screen.getByText(mockUser.company.name)).toBeInTheDocument();
    expect(screen.getByText(mockUser.address.city)).toBeInTheDocument();
  });

  it('should display error message when fetch fails', async () => {
    // Mock failed fetch response
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 500
      })
    );

    render(<UserProfile />);

    // Wait for error message to appear
    await waitFor(() => {
      expect(screen.getByTestId('error')).toBeInTheDocument();
    });

    expect(screen.getByText(/Error:/)).toBeInTheDocument();
    expect(screen.getByText(/Failed to fetch user data/)).toBeInTheDocument();
  });

  it('should display error message when network error occurs', async () => {
    // Mock network error
    global.fetch = vi.fn(() =>
      Promise.reject(new Error('Network error'))
    );

    render(<UserProfile />);

    // Wait for error message to appear
    await waitFor(() => {
      expect(screen.getByTestId('error')).toBeInTheDocument();
    });

    expect(screen.getByText(/Error:/)).toBeInTheDocument();
    expect(screen.getByText(/Network error/)).toBeInTheDocument();
  });

  it('should call fetch with correct URL', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockUser)
      })
    );

    render(<UserProfile />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'https://jsonplaceholder.typicode.com/users/1'
      );
    });

    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
