import { describe, it, expect } from 'vitest';
import { checkAvailability } from '../src/availability.js';

describe('Smart Campus Baseline Availability', () => {
  it('accepts free 60-minute slot', () => {
    const res = checkAvailability({ start: 660, end: 720, now: 540, blocked: false });
    expect(res.available).toBe(true);
  });

  it('rejects blocked room', () => {
    const res = checkAvailability({ start: 660, end: 720, now: 540, blocked: true });
    expect(res.reasonCode).toBe('ROOM_BLOCKED');
  });

  it('rejects 121-minute slot with explicit cap explanation', () => {
    const res = checkAvailability({ start: 660, end: 781, now: 540, blocked: false });
    expect(res.available).toBe(false);
    expect(res.reasonCode).toBe('MAX_DURATION');
    expect(res.message).toContain('121 min');
    expect(res.message).toContain('120-minute maximum');
  });

  it('accepts exact 120-minute boundary slot', () => {
    const res = checkAvailability({ start: 660, end: 780, now: 540, blocked: false });
    expect(res.available).toBe(true);
  });

  it('rejects zero duration with NON_POSITIVE_DURATION', () => {
    const res = checkAvailability({ start: 660, end: 660, now: 540, blocked: false });
    expect(res.available).toBe(false);
    expect(res.reasonCode).toBe('NON_POSITIVE_DURATION');
  });

  it('rejects negative duration (-15 min) with NON_POSITIVE_DURATION', () => {
    const res = checkAvailability({ start: 675, end: 660, now: 540, blocked: false });
    expect(res.available).toBe(false);
    expect(res.reasonCode).toBe('NON_POSITIVE_DURATION');
  });

  it('rejects non-integer float/NaN inputs with INVALID_TYPE', () => {
    expect(checkAvailability({ start: 660.5, end: 720, now: 540 }).reasonCode).toBe('INVALID_TYPE');
    expect(checkAvailability({ start: 660, end: Number.NaN, now: 540 }).reasonCode).toBe('INVALID_TYPE');
  });

  it('preserves unsorted booking array order and finds earliest conflict in O(n)', () => {
    const unsorted = [
      { start: 700, end: 760 },
      { start: 600, end: 680 }
    ];
    const snapshot = structuredClone(unsorted);
    const res = checkAvailability({ start: 650, end: 720, now: 540, bookings: unsorted });
    expect(res.available).toBe(false);
    expect(res.message).toContain('600-680');
    expect(unsorted).toEqual(snapshot);
  });
});
