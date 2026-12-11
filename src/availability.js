/**
 * Smart Campus Room B-304 Availability Checker — Baseline (before Issue #1 fix)
 */
export const DEFAULT_BOOKINGS = [
  { start: 600, end: 660, title: 'SE Team Standup' },
  { start: 840, end: 930, title: 'Algorithms Study Group' }
];

export function checkAvailability({ start, end, now = 540, blocked = false, bookings = DEFAULT_BOOKINGS }) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(now)) {
    return { available: false, reasonCode: 'INVALID_TYPE', message: 'Validation error: Times must be integer minutes.' };
  }
  const duration = end - start;
  if (duration <= 0) {
    return {
      available: false,
      reasonCode: 'NON_POSITIVE_DURATION',
      message: 'Validation error: Duration must be greater than 0 minutes (1–120 min allowed).'
    };
  }
  if (start < 0 || end > 1440) {
    return { available: false, reasonCode: 'INVALID_RANGE', message: 'Validation error: Interval must stay within 00:00–24:00 (0–1440 min).' };
  }
  if (start <= now) {
    return { available: false, reasonCode: 'PAST_TIME', message: 'Validation error: Start time must be strictly after current time.' };
  }
  if (duration > 120) {
    return {
      available: false,
      reasonCode: 'MAX_DURATION',
      message: `Validation error: Requested duration (${duration} min) exceeds the 120-minute maximum (1–120 min allowed).`
    };
  }
  if (blocked) {
    return { available: false, reasonCode: 'ROOM_BLOCKED', message: 'Unavailable: Room B-304 is blocked.' };
  }
  let earliestOverlap = null;
  for (const b of bookings) {
    if (start < b.end && end > b.start) {
      if (!earliestOverlap || b.start < earliestOverlap.start) {
        earliestOverlap = b;
      }
    }
  }
  if (earliestOverlap) {
    return {
      available: false,
      reasonCode: 'OVERLAP',
      message: `Unavailable: Overlaps existing booking (${earliestOverlap.start}-${earliestOverlap.end}).`
    };
  }
  return { available: true, reasonCode: 'AVAILABLE', message: 'Available: Room B-304 is free.' };
}
