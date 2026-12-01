import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { AdminRoute } from '../components/common/AdminRoute';
import Login from '../pages/Login';
import Register from '../pages/Register';
import { mockApi } from '../api/mockAdapter';

function renderWithProviders(ui, initialEntries = ['/']) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Auth validation and route guards', () => {
  it('shows validation errors on empty Login submission', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Login />);

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/Email is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/Password must be at least 6 characters/i)).toBeInTheDocument();
  });

  it('validates password mismatch on Register', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Register />);

    await user.type(screen.getByLabelText(/Full name/i), 'Test User');
    await user.type(screen.getByLabelText(/Email address/i), 'test@mnnit.ac.in');
    await user.type(screen.getByLabelText(/^Password/i), 'password123');
    await user.type(screen.getByLabelText(/Confirm password/i), 'mismatch123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated user from ProtectedRoute to Login', async () => {
    localStorage.clear();
    renderWithProviders(
      <Routes>
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <div>Private Profile</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>,
      ['/profile']
    );

    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });
  });

  it('blocks non-admin user from AdminRoute', async () => {
    localStorage.setItem('pathable_auth_token', 'mock-jwt:user-demo-1:user');
    localStorage.setItem(
      'pathable_auth_user',
      JSON.stringify({ _id: 'user-demo-1', name: 'Demo Student', role: 'user' })
    );

    renderWithProviders(
      <Routes>
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <div>Admin Only</div>
            </AdminRoute>
          }
        />
      </Routes>,
      ['/admin']
    );

    expect(await screen.findByText(/Administrator Access Required/i)).toBeInTheDocument();
    localStorage.clear();
  });
});

describe('Mock API adapter contract', () => {
  it('returns found route and not-found route cleanly', async () => {
    const found = await mockApi.findRoute({
      fromId: 'place-main-gate',
      toId: 'place-central-library',
      profile: { wheelchair: true, maxSlopePercent: 5 },
    });
    expect(found.found).toBe(true);
    expect(found.distanceM).toBeGreaterThan(0);
    expect(found.steps.length).toBeGreaterThan(0);

    const notFound = await mockApi.findRoute({
      fromId: 'place-main-gate',
      toId: 'place-hostel-zone',
      profile: { wheelchair: true },
    });
    expect(notFound.found).toBe(false);
    expect(notFound.blockers.length).toBeGreaterThan(0);
  });
});
