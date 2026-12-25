import { BookingData, ShowVenue } from '@/services/ai-chat';

export function formatCurrency(value: number) {
  return `\u20B9 ${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

export function flattenShows(venues: ShowVenue[]) {
  return venues.map((venue) => ({
    ...venue,
    normalizedShows: Object.entries(venue.shows).flatMap(([format, timings]) =>
      timings.map((timing) => ({
        ...timing,
        format,
      }))
    ),
  }));
}

export function getAccentColor(format: string) {
  if (format === 'IMAX 3D') {
    return '#38A04A';
  }
  if (format === '3D') {
    return '#7A7A7A';
  }
  if (format === 'INSIGNIA') {
    return '#A12C7A';
  }
  return '#3E8C2E';
}

export function getFormatGradient(format: string): [string, string] {
  if (format.includes('IMAX')) {
    return ['#2E0699', '#00BFFF'];
  }
  if (format === '3D') {
    return ['#5E0694', '#FF003C'];
  }
  if (format === 'INSIGNIA') {
    return ['#5A2AA6', '#FF4FA2'];
  }
  return ['#6A6A6A', '#B9B9B9'];
}

/**
 * Single rule for whether a booking counts as confirmed, used by every part of the
 * booking confirmation card (header, icon, badge, poster row).
 * The Stripe webhook writes status "confirmed" + payment_status "success", while the
 * backend constants call a paid booking "completed"; accept either.
 */
export function isBookingConfirmed(booking: Pick<BookingData, 'status' | 'payment_info'>) {
  if (booking.status === 'cancelled') {
    return false;
  }
  const paymentStatus = booking.payment_info?.payment_status;
  return (
    booking.status === 'confirmed' || paymentStatus === 'success' || paymentStatus === 'completed'
  );
}

/** e.g. "Sun, 21 Feb 2027, 4:00 PM". Null for older bookings saved without a show time. */
export function formatShowDateTime(epochSeconds?: number) {
  if (!epochSeconds) {
    return null;
  }
  const date = new Date(epochSeconds * 1000);
  const day = date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${day}, ${time}`;
}

/** e.g. "PVR Inorbit, Screen 4", with whichever parts the booking has. */
export function formatVenue(booking: Pick<BookingData, 'theatre_name' | 'screen_number'>) {
  const parts = [
    booking.theatre_name,
    booking.screen_number ? `Screen ${booking.screen_number}` : undefined,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : null;
}
