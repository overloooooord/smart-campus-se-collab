/**
 * Smart Campus Room B-304 Availability Checker — Baseline (before Issue #1 fix)
 */
export const DEFAULT_BOOKINGS = [
  { start: 600, end: 660, title: 'SE Team Standup' },
  { start: 840, end: 930, title: 'Algorithms Study Group' }
];

export function checkAvailability({ start, end, now = 540, blocked = false, bookings = DEFAULT_BOOKINGS }) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(now)) {
    return { available: false, reasonCode: 'INVALID_TYPE', message: 'Times must be integer minutes.' };
  }
  if (start < 0 || end > 1440 || start >= end) {
    return { available: false, reasonCode: 'INVALID_RANGE', message: 'Invalid interval bounds.' };
  }
  if (start <= now) {
    return { available: false, reasonCode: 'PAST_TIME', message: 'Start time must be after current time.' };
  }
  // Issue #1 baseline gap: generic feedback without stating the 1..120 minute cap clearly
  if (end - start > 120) {
    return { available: false, reasonCode: 'MAX_DURATION', message: 'Unavailable: Invalid slot.' };
  }
  if (blocked) {
    return { available: false, reasonCode: 'ROOM_BLOCKED', message: 'Unavailable: Room B-304 is blocked.' };
  }
  const safeBookings = bookings.map(b => ({ ...b })).sort((a, b) => a.start - b.start);
  for (const b of safeBookings) {
    if (start < b.end && end > b.start) {
      return { available: false, reasonCode: 'OVERLAP', message: `Unavailable: Overlaps existing booking (${b.start}-${b.end}).` };
    }
  }
  return { available: true, reasonCode: 'AVAILABLE', message: 'Available: Room B-304 is free.' };
}
