import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('submits trimmed city and selected units', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    const cityInput = screen.getByLabelText(/city/iu);
    const unitsSelect = screen.getByLabelText(/units/iu);
    const submitButton = screen.getByRole('button', { name: /search/iu });

    expect(submitButton).toBeDisabled();

    await user.type(cityInput, '  London  ');
    await user.selectOptions(unitsSelect, 'imperial');
    await user.click(submitButton);

    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('London', 'imperial');
  });

  it('keeps submit button disabled when input contains only whitespace', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByLabelText(/city/iu), '   ');
    const submitButton = screen.getByRole('button', { name: /search/iu });

    expect(submitButton).toBeDisabled();
    await user.click(submitButton);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('disables input, select and button when disabled prop is true', () => {
    render(<SearchBar onSearch={vi.fn()} disabled={true} />);

    expect(screen.getByLabelText(/city/iu)).toBeDisabled();
    expect(screen.getByLabelText(/units/iu)).toBeDisabled();
    expect(screen.getByRole('button', { name: /search/iu })).toBeDisabled();
  });
});
