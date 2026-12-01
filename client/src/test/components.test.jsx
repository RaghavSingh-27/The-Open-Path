import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouteExplanation } from '../components/routing/RouteExplanation';
import { VoteButtons } from '../components/reports/VoteButtons';
import { ReportStatusBadge } from '../components/common/StatusBadge';
import { RoutePanel } from '../components/routing/RoutePanel';
import { DEFAULT_ACCESSIBILITY_PROFILE } from '../utils/formatters';

function wrap(ui) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('RouteExplanation', () => {
  it('announces found route distance, explanation, and readable steps via aria-live', () => {
    const result = {
      found: true,
      distanceM: 365,
      baselineDistanceM: 310,
      explanation: 'Avoids 12 stone steps using Admin North Ramp.',
      steps: ['Start at Main Gate', 'Take Admin North Ramp'],
    };

    wrap(<RouteExplanation routeResult={result} profile={{ wheelchair: true, maxSlopePercent: 5 }} />);

    const region = screen.getByRole('region', { name: /route search result/i });
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText('365 m')).toBeInTheDocument();
    expect(screen.getByText(/Avoids 12 stone steps/i)).toBeInTheDocument();
    expect(screen.getByText('Start at Main Gate')).toBeInTheDocument();
    expect(screen.getByText('Wheelchair user')).toBeInTheDocument();
  });

  it('renders backend reason and blockers when no accessible route is found', () => {
    const result = {
      found: false,
      reason: 'Pathway is blocked by verified report.',
      blockers: [{ pathwayId: 'p1', pathwayName: 'Library East Walk', cause: 'Construction trench' }],
    };

    wrap(<RouteExplanation routeResult={result} profile={DEFAULT_ACCESSIBILITY_PROFILE} />);

    expect(
      screen.getByText(/No accessible route could be found for the selected preferences/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Library East Walk/i)).toBeInTheDocument();
    expect(screen.getByText(/Construction trench/i)).toBeInTheDocument();
  });
});

describe('RoutePanel interactions', () => {
  it('allows searching places and submitting a route request', async () => {
    const user = userEvent.setup();
    const onFindRoute = vi.fn();
    const places = [
      { _id: 'p1', name: 'Main Gate', code: 'GATE', isSearchable: true },
      { _id: 'p2', name: 'Central Library', code: 'LIB', isSearchable: true },
    ];

    wrap(
      <RoutePanel
        places={places}
        fromId="p1"
        toId="p2"
        fromCoords={null}
        profile={DEFAULT_ACCESSIBILITY_PROFILE}
        routeResult={null}
        isSearching={false}
        searchError={null}
        isLocating={false}
        onChangeFromId={vi.fn()}
        onChangeToId={vi.fn()}
        onSwap={vi.fn()}
        onClear={vi.fn()}
        onUseCurrentLocation={vi.fn()}
        onChangeProfile={vi.fn()}
        onFindRoute={onFindRoute}
      />
    );

    const submitBtn = screen.getByRole('button', { name: /find accessible route/i });
    expect(submitBtn).toBeEnabled();
    await user.click(submitBtn);
    expect(onFindRoute).toHaveBeenCalledTimes(1);
  });
});

describe('VoteButtons and StatusBadge', () => {
  it('disables voting when logged out or on own report', () => {
    const sampleReport = {
      _id: 'rep-1',
      status: 'pending',
      confirmCount: 2,
      disputeCount: 1,
      reporter: { _id: 'u1' },
      userVote: null,
    };

    const { rerender } = render(
      <VoteButtons
        report={sampleReport}
        currentUserId={null}
        isAuthenticated={false}
        onVote={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /confirm/i })).toBeDisabled();
    expect(screen.getByText(/Sign in to confirm or dispute/i)).toBeInTheDocument();

    rerender(
      <VoteButtons
        report={sampleReport}
        currentUserId="u1"
        isAuthenticated={true}
        onVote={vi.fn()}
      />
    );
    expect(screen.getByRole('button', { name: /dispute/i })).toBeDisabled();
    expect(screen.getByText(/cannot vote on a report you submitted/i)).toBeInTheDocument();
  });

  it('triggers onVote when eligible user clicks confirm', async () => {
    const user = userEvent.setup();
    const onVote = vi.fn();
    render(
      <VoteButtons
        report={{
          _id: 'rep-2',
          status: 'pending',
          confirmCount: 1,
          disputeCount: 0,
          reporter: { _id: 'u1' },
          userVote: null,
        }}
        currentUserId="u2"
        isAuthenticated={true}
        onVote={onVote}
      />
    );

    await user.click(screen.getByRole('button', { name: /confirm \(1\)/i }));
    expect(onVote).toHaveBeenCalledWith('confirm');
  });

  it('displays non-color status text labels', () => {
    render(<ReportStatusBadge status="verified" />);
    expect(screen.getByText('Verified Barrier')).toBeInTheDocument();
  });
});
