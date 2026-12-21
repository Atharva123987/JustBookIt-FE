import { BookingData, ShowVenue } from '@/services/ai-chat';

export function formatCurrency(value: number) {
  return `\u20B9 ${value}`;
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
  const paymentStatus = booking.payment_info?.payment_status;
  return (
    booking.status === 'confirmed' || paymentStatus === 'success' || paymentStatus === 'completed'
  );
}
