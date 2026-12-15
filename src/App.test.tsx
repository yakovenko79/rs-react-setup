import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

const mockResponse = (body: unknown, ok = true) => ({
  ok,
  json: () => Promise.resolve(body),
});

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('searches for a city, displays current weather and allows saving it', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        mockResponse({ results: [{ name: 'London', latitude: 51.5, longitude: -0.13 }] }),
      )
      .mockResolvedValueOnce(mockResponse({ current: { temperature_2m: 20, weather_code: 0 } }));
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(screen.getByLabelText(/city/iu), 'London');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('20°C')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^save$/iu }));
    expect(screen.getByRole('button', { name: /^saved$/iu })).toBeDisabled();
    expect(screen.getByText(/20°C — Clear sky/iu)).toBeInTheDocument();
  });

  it('displays an error alert when city is not found', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValueOnce(mockResponse({ results: [] }));
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(screen.getByLabelText(/city/iu), 'UnknownCity');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/city not found/iu);
  });
});
