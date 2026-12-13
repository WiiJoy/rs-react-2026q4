import { describe, expect, it } from 'vitest';

import { formatTemp } from './temperature';

describe('formatTemp', () => {
  it('formats metric values with the °C suffix', () => {
    expect(formatTemp(22, 'metric')).toBe('22°C');
  });

  it('converts to imperial and formats with the °F suffix', () => {
    expect(formatTemp(0, 'imperial')).toBe('32°F');
    expect(formatTemp(22, 'imperial')).toBe('72°F');
    expect(formatTemp(37, 'imperial')).toBe('99°F');
  });

  it('rounds half up', () => {
    expect(formatTemp(12.5, 'metric')).toBe('13°C');
  });

  it('rounds negative values', () => {
    expect(formatTemp(-12.6, 'metric')).toBe('-13°C');
  });

  it('handles the point where both scales meet', () => {
    expect(formatTemp(-40, 'imperial')).toBe('-40°F');
  });
});
