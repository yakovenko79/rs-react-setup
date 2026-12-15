import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTrigger } from './ErrorTrigger';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('catches render errors, logs them, and recovers on Try again click', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <p>Safe content</p>
        <ErrorTrigger />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Safe content')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /break the app/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
    expect(screen.queryByText('Safe content')).not.toBeInTheDocument();
    expect(consoleSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /try again/iu }));

    expect(screen.getByText('Safe content')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /break the app/iu })).toBeInTheDocument();
  });
});
