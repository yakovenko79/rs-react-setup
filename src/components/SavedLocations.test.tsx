import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SavedLocations } from './SavedLocations';
import type { SavedLocation } from '../types';

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'loc-1',
  name: 'London',
  latitude: 51.5,
  longitude: -0.13,
  units: 'metric',
  weather: { tempC: 20, code: 0, fetchedAt: 1000 },
  status: 'success',
  ...overrides,
});

describe('SavedLocations — rendering', () => {
  it('renders empty state message when list is empty', () => {
    render(<SavedLocations locations={[]} onRefetch={vi.fn()} onRemove={vi.fn()} />);

    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('renders items with their respective units and weather', () => {
    const locations = [
      makeLocation({
        id: '1',
        name: 'London',
        units: 'metric',
        weather: { tempC: 20, code: 0, fetchedAt: 1 },
      }),
      makeLocation({
        id: '2',
        name: 'New York',
        units: 'imperial',
        weather: { tempC: 20, code: 2, fetchedAt: 1 },
      }),
    ];

    render(<SavedLocations locations={locations} onRefetch={vi.fn()} onRemove={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText(/20°C — Clear sky/iu)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'New York' })).toBeInTheDocument();
    expect(screen.getByText(/68°F — Partly cloudy/iu)).toBeInTheDocument();
  });
});

describe('SavedLocations — actions & statuses', () => {
  it('calls onRefetch and onRemove with location id', async () => {
    const user = userEvent.setup();
    const onRefetch = vi.fn();
    const onRemove = vi.fn();

    render(
      <SavedLocations
        locations={[makeLocation({ id: 'loc-42' })]}
        onRefetch={onRefetch}
        onRemove={onRemove}
      />,
    );

    await user.click(screen.getByRole('button', { name: /refetch/iu }));
    expect(onRefetch).toHaveBeenCalledWith('loc-42');

    await user.click(screen.getByRole('button', { name: /remove/iu }));
    expect(onRemove).toHaveBeenCalledWith('loc-42');
  });
});

describe('SavedLocations — statuses', () => {
  it('shows updating status and disables Refetch button when loading', () => {
    render(
      <SavedLocations
        locations={[makeLocation({ status: 'loading' })]}
        onRefetch={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(/updating/iu);
    expect(screen.getByRole('button', { name: /refetch/iu })).toBeDisabled();
  });

  it('shows error alert while keeping cached temperature when status is error', () => {
    render(
      <SavedLocations
        locations={[
          makeLocation({
            status: 'error',
            error: 'Network error.',
            weather: { tempC: 15, code: 1, fetchedAt: 1 },
          }),
        ]}
        onRefetch={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Network error.');
    expect(screen.getByText(/15°C — Mainly clear/iu)).toBeInTheDocument();
  });
});
