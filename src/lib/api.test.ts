import { describe, expect, it } from 'vitest';
import { cleanParams } from '@/lib/api';
import { getBooleanParam, oneOf, updateParams } from '@/lib/searchParams';

describe('cleanParams', () => {
  it('drops empty values but keeps false and zero', () => {
    expect(
      cleanParams({
        blood_group: 'A+',
        location: '',
        name: undefined,
        page: 0,
        available_only: false,
      }),
    ).toEqual({ blood_group: 'A+', page: 0, available_only: false });
  });
});

describe('getBooleanParam', () => {
  it('distinguishes false from a missing value', () => {
    expect(getBooleanParam(new URLSearchParams('available_only=false'), 'available_only', true)).toBe(
      false,
    );
    expect(getBooleanParam(new URLSearchParams(''), 'available_only', true)).toBe(true);
  });
});

describe('updateParams', () => {
  it('removes empty values and resets page explicitly', () => {
    const current = new URLSearchParams('page=3&blood_group=A%2B&name=Arif');
    const next = updateParams(current, { blood_group: undefined, name: 'Rahim', page: 1 });
    expect(next.toString()).toBe('page=1&name=Rahim');
  });
});

describe('oneOf', () => {
  it('accepts allowed values and falls back otherwise', () => {
    expect(oneOf('newest', ['urgency', 'newest'] as const, 'urgency')).toBe('newest');
    expect(oneOf('bogus', ['urgency', 'newest'] as const, 'urgency')).toBe('urgency');
    expect(oneOf(null, ['urgency', 'newest'] as const, 'urgency')).toBe('urgency');
  });
});
