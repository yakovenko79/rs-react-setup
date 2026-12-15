import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WeatherCard } from './WeatherCard';
import type { WeatherResult } from '../types';

const makeWeatherResult = (overrides: Partial<WeatherResult> = {}): WeatherResult => ({
  name: 'London',
  latitude: 51.5,
  longitude: -0.13,
  units: 'metric',
  tempC: 20,
  code: 0,
  fetchedAt: 1000,
  ...overrides,
});

describe('WeatherCard — states', () => {
  it('renders a prompt when status is idle', () => {
    render(<WeatherCard state={{ status: 'idle' }} />);

    expect(screen.getByText(/enter a city to see the weather/iu)).toBeInTheDocument();
  });

  it('renders a status indicator when loading', () => {
    render(<WeatherCard state={{ status: 'loading' }} />);

    expect(screen.getByRole('status')).toHaveTextContent(/loading/iu);
  });

  it('renders an alert with error message when status is error', () => {
    render(<WeatherCard state={{ status: 'error', message: 'City not found' }} />);

    expect(screen.getByRole('alert')).toHaveTextContent('City not found');
  });

  it('renders city heading, metric temperature and weather description on success', () => {
    render(
      <WeatherCard
        state={{
          status: 'success',
          data: makeWeatherResult({ name: 'London', tempC: 20, code: 1, units: 'metric' }),
        }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('20°C')).toBeInTheDocument();
    expect(screen.getByText('Mainly clear')).toBeInTheDocument();
  });

  it('converts and renders Fahrenheit when units are imperial', () => {
    render(
      <WeatherCard
        state={{
          status: 'success',
          data: makeWeatherResult({ tempC: 20, units: 'imperial' }),
        }}
      />,
    );

    expect(screen.getByText('68°F')).toBeInTheDocument();
  });
});

describe('WeatherCard — save button', () => {
  it('does not render save button when onSave is not provided', () => {
    render(<WeatherCard state={{ status: 'success', data: makeWeatherResult() }} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('calls onSave when Save button is clicked', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <WeatherCard
        state={{ status: 'success', data: makeWeatherResult() }}
        onSave={onSave}
        isSaved={false}
      />,
    );

    const saveButton = screen.getByRole('button', { name: /^save$/iu });
    await user.click(saveButton);

    expect(onSave).toHaveBeenCalledOnce();
  });

  it('disables button and displays Saved when location is already saved', () => {
    render(
      <WeatherCard
        state={{ status: 'success', data: makeWeatherResult() }}
        onSave={vi.fn()}
        isSaved={true}
      />,
    );

    const savedButton = screen.getByRole('button', { name: /^saved$/iu });
    expect(savedButton).toBeDisabled();
  });
});
