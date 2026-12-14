import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('keeps the input controlled: typing updates the value', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSubmit={vi.fn()} />);
    const input = screen.getByLabelText('City');
    await user.type(input, 'London');
    expect(input).toHaveValue('London');
  });

  it('submits the query with the selected units and keeps the query afterwards', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SearchBar onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('City'), 'London');
    await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSubmit).toHaveBeenCalledWith('London', 'imperial');
    expect(screen.getByLabelText('City')).toHaveValue('London');
  });

  it('disables the Search button when no submit handler is wired', () => {
    render(<SearchBar />);
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });
});

describe('SearchBar - disabled states', () => {
  it('keeps the Search button disabled while the input is empty or whitespace-only', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSubmit={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Search' });

    expect(button).toBeDisabled();
    await user.type(screen.getByLabelText('City'), '   ');
    expect(button).toBeDisabled();
  });

  it('submits the trimmed query', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SearchBar onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('City'), '  London  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSubmit).toHaveBeenCalledWith('London', 'metric');
  });
});
