import { describe, expect, it } from 'vitest';
import { formatPrice } from './formatPrice';

describe('formatPrice', () => {
  it('formats USD with two decimals', () => {
    expect(formatPrice(59.97)).toBe('$59.97');
  });

  it('rounds at the display layer: float drift never reaches the user', () => {
    expect(formatPrice(13.049999999999999)).toBe('$13.05');
  });

  it('formats zero and integers deterministically', () => {
    expect(formatPrice(0)).toBe('$0.00');
    expect(formatPrice(120)).toBe('$120.00');
  });
});
