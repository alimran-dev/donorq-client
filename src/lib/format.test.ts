import { describe, expect, it } from 'vitest';
import { formatDate, formatLastDonation, initials, pluralize } from '@/lib/format';

describe('formatDate', () => {
  it('formats an ISO date in en-GB', () => {
    expect(formatDate('2026-12-20')).toBe('20 Dec 2026');
  });

  it('preserves the literal Never sentinel', () => {
    expect(formatDate('Never')).toBe('Never');
    expect(formatDate(null)).toBe('Never');
  });

  it('returns unparseable input unchanged', () => {
    expect(formatDate('Immediately')).toBe('Immediately');
  });
});

describe('formatLastDonation', () => {
  it('describes a donor who has never donated', () => {
    expect(formatLastDonation('Never')).toBe('Never donated');
    expect(formatLastDonation(null)).toBe('Never donated');
  });

  it('formats a real donation date', () => {
    expect(formatLastDonation('2026-09-10')).toMatch(/^Last donated 10 Sep/);
  });
});

describe('pluralize', () => {
  it('uses the singular for one', () => {
    expect(pluralize(1, 'donor')).toBe('donor');
  });

  it('uses the plural for zero and many', () => {
    expect(pluralize(0, 'donor')).toBe('donors');
    expect(pluralize(3, 'bag')).toBe('bags');
  });
});

describe('initials', () => {
  it('takes at most two initials', () => {
    expect(initials('Rahim Uddin')).toBe('RU');
    expect(initials('DonorQ QA Donor')).toBe('DQ');
  });
});
