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

  it('rejects 121-minute slot', () => {
    const res = checkAvailability({ start: 660, end: 781, now: 540, blocked: false });
    expect(res.available).toBe(false);
    expect(res.reasonCode).toBe('MAX_DURATION');
  });
});
