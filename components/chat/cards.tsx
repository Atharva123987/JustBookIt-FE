import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaskedView from '@react-native-masked-view/masked-view';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BookingData, MovieSummary, TheatreLayout } from '@/services/ai-chat';

import { SEAT_OPTIONS } from './constants';
import {
  ChatAttachment,
  MoviePressHandler,
  PaymentMethod,
  PaymentPressHandler,
  SeatCountPressHandler,
  SeatProceedHandler,
  SeatToggleHandler,
  ShowPressHandler,
  ShowWithFormat,
} from './types';
import {
  bubble,
  card,
  colors,
  disabledLook,
  panel,
  pressedFeedback,
  radius,
  spacing,
  type,
} from './tokens';
import {
  flattenShows,
  formatCurrency,
  getAccentColor,
  getFormatGradient,
  isBookingConfirmed,
} from './utils';

function GradientText({
  text,
  colors,
  style,
}: {
  text: string;
  colors: [string, string];
  style: object;
}) {
  return (
    <MaskedView maskElement={<Text style={style}>{text}</Text>}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}>
        <Text style={[style, styles.gradientTextMask]}>{text}</Text>
      </LinearGradient>
    </MaskedView>
  );
}

function StripeLogo() {
  return (
    <View style={styles.logoWrap}>
      <Text style={styles.stripeText}>stripe</Text>
    </View>
  );
}

export function PromptCard({
  label,
  onPress,
}: {
  label: string;
  onPress: (label: string) => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.promptCard, pressed ? styles.pressed : null]}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => onPress(label)}>
      <Text style={styles.promptText}>{label}</Text>
    </Pressable>
  );
}

export function UserBubble({ text }: { text: string }) {
  return (
    <View style={[styles.messageBubble, styles.userMessageBubble]}>
      <Text style={styles.messageText}>{text}</Text>
    </View>
  );
}

export function AssistantBubble({ text }: { text: string }) {
  return (
    <View style={[styles.messageBubble, styles.assistantMessageBubble]}>
      <Text style={styles.messageText}>{text}</Text>
    </View>
  );
}

function MovieListCard({
  movie,
  onPress,
}: {
  movie: MovieSummary;
  onPress: MoviePressHandler;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.movieCard, pressed ? styles.pressed : null]}
      accessibilityRole="button"
      accessibilityLabel={`Show times for ${movie.title}`}
      onPress={() => onPress(movie)}>
      <Image
        source={movie.poster_url ? { uri: movie.poster_url } : null}
        contentFit="cover"
        style={[styles.posterBase, styles.moviePoster]}
      />
      <View style={styles.movieCardContent}>
        <Text style={styles.movieTitle} numberOfLines={3}>
          {movie.title}
        </Text>
        <Text style={styles.movieReleaseDate}>
          Release date -{' '}
          {new Date(movie.release_date).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </Text>
        {movie.description ? (
          <Text style={styles.movieDescription} numberOfLines={4}>
            {movie.description}
          </Text>
        ) : null}
      </View>
      <View style={styles.movieArrowWrap}>
        <View style={styles.movieArrowButton}>
          <MaterialIcons name="arrow-forward" size={18} color="#4D007A" />
        </View>
      </View>
    </Pressable>
  );
}

const TICKET_NOTCH_RADIUS = 7;
const TICKET_NOTCH_TOP = 21;
const TICKET_MAIN_HEIGHT = 38;
const TICKET_NOTCH_RING = 10;

/** One side notch: a ring in the ticket colour whose hole sits on the chip edge. */
function TicketNotch({ side }: { side: 'left' | 'right' }) {
  const outer = TICKET_NOTCH_RADIUS + TICKET_NOTCH_RING;
  return (
    <View style={styles.ticketNotch}>
      <View
        style={[
          styles.ticketNotchRing,
          {
            width: outer * 2,
            height: outer * 2,
            borderRadius: outer,
            top: -TICKET_NOTCH_RING,
            left: side === 'left' ? -outer : TICKET_NOTCH_RADIUS - outer,
          },
        ]}
      />
    </View>
  );
}

function TicketCard({
  show,
  onPress,
}: {
  show: ShowWithFormat;
  onPress: ShowPressHandler;
}) {
  const timeLabel = new Date(show.show_timing).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const accentBorders = {
    borderLeftColor: getAccentColor(show.format),
    borderRightColor: getAccentColor(show.format),
  };

  return (
    <Pressable
      style={({ pressed }) => [styles.ticketShell, pressed ? styles.pressed : null]}
      accessibilityRole="button"
      accessibilityLabel={`${timeLabel} ${show.format} show`}
      onPress={() => onPress(show)}>
      <View style={styles.ticketCardFrame}>
        {/* The ticket body is painted in pieces so the side notches are real gaps
            that show whatever background is behind the chip. */}
        <View style={[styles.ticketMainTop, accentBorders]} />
        <View style={styles.ticketNotchBand}>
          <TicketNotch side="left" />
          <View style={styles.ticketNotchFill} />
          <TicketNotch side="right" />
        </View>
        <View style={[styles.ticketMainBottom, accentBorders]} />
        <View style={styles.ticketMain} pointerEvents="none">
          <Text style={styles.ticketTime} numberOfLines={1}>
            {timeLabel}
          </Text>
          <GradientText
            text={show.format}
            colors={getFormatGradient(show.format)}
            style={styles.ticketFormatText}
          />
        </View>
        <View style={[styles.ticketStub, accentBorders]}>
          <Text style={styles.ticketPrice} numberOfLines={1}>
            {show.price_label}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function SeatSelectionCard({
  show,
  onSeatCountPress,
}: {
  show: ShowWithFormat;
  onSeatCountPress: SeatCountPressHandler;
}) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>How many seats do you want?</Text>
      <Text style={styles.seatSelectionSubtitle}>
        {new Date(show.show_timing).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })}{' '}
        {show.format}
      </Text>
      <View style={styles.seatOptionsRow}>
        {SEAT_OPTIONS.map((seatCount) => (
          <Pressable
            key={seatCount}
            style={({ pressed }) => [styles.optionButton, styles.seatOption, pressed ? styles.pressed : null]}
            accessibilityRole="button"
            accessibilityLabel={`${seatCount} seats`}
            onPress={() => onSeatCountPress(seatCount, show)}>
            <Text style={styles.seatOptionText}>{seatCount}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function SeatMapCard({
  layout,
  selectedSeatNumbers,
  onSeatToggle,
  onProceedToBooking,
}: {
  layout: TheatreLayout;
  selectedSeatNumbers: string[];
  onSeatToggle: SeatToggleHandler;
  onProceedToBooking: SeatProceedHandler;
}) {
  const exitSet = new Set(layout.exits);
  const verticalAisles = new Set(layout.aisles?.vertical_after_seat_indexes ?? []);
  const horizontalAisles = new Set(layout.aisles?.horizontal_after_rows ?? []);
  const seatLookup = new Map(
    layout.seat_rows.flatMap((row) => row.seats.map((seat) => [seat.seat_number, seat] as const))
  );
  const selectedSeatTotal = selectedSeatNumbers.reduce(
    (sum, seatNumber) => sum + (seatLookup.get(seatNumber)?.cost ?? 0),
    0
  );

  return (
    <View style={styles.seatMapCard}>
      <View style={styles.seatMapHeader}>
        <View style={styles.seatMapHeaderInfo}>
          <Text style={styles.summaryTitle}>Choose Your Seats</Text>
          <Text style={styles.seatMapSubtitle}>
            Screen {layout.screen_number} - {layout.show_type}
          </Text>
          {typeof layout.available_seats === 'number' ? (
            <Text style={styles.availableSeatCount}>
              {layout.available_seats} seats available
            </Text>
          ) : null}
        </View>
        <View style={styles.seatPriceBadge}>
          <Text style={styles.seatPriceLabel}>From</Text>
          <Text style={styles.seatPriceValue}>{formatCurrency(layout.price_label)}</Text>
        </View>
      </View>

      <View style={styles.seatLegendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, styles.legendAvailable]} />
          <Text style={styles.legendText}>Available</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, styles.legendSelected]} />
          <Text style={styles.legendText}>Selected</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, styles.legendReserved]} />
          <Text style={styles.legendText}>Reserved</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, styles.legendBooked]} />
          <Text style={styles.legendText}>Booked</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.seatMapScrollContent}>
        <View style={styles.seatMapViewport}>
          <View style={styles.seatMapTopRow}>
            <ExitChip visible={exitSet.has('top-left')} side="left" />
            <View style={styles.seatMapTopSpacer} />
            <ExitChip visible={exitSet.has('top-right')} side="right" />
          </View>

          <View style={styles.seatGridShell}>
            <View style={styles.exitColumn}>
              <ExitChip visible={exitSet.has('middle-left')} side="left" compact />
            </View>

            <View style={styles.seatGrid}>
              {layout.seat_rows.map((row) => (
                <View key={row.row} style={styles.seatRowWrap}>
                  <View style={styles.seatRow}>
                    <Text style={styles.rowLabel}>{row.row}</Text>
                    <View style={styles.seatRowSeats}>
                      {row.seats.map((seat, seatIndex) => {
                        const isSelected = selectedSeatNumbers.includes(seat.seat_number);
                        const isDisabled = seat.status !== 'available';

                        return (
                          <View key={seat.seat_number} style={styles.seatCell}>
                            <Pressable
                              onPress={() => onSeatToggle(seat.seat_number)}
                              disabled={isDisabled}
                              accessibilityRole="button"
                              accessibilityLabel={`Seat ${seat.seat_number}`}
                              accessibilityState={{ disabled: isDisabled, selected: isSelected }}
                              style={({ pressed }) => [
                                styles.seatButton,
                                seat.type === 'VIP' ? styles.vipSeat : styles.regularSeat,
                                seat.status === 'booked' ? styles.bookedSeat : null,
                                seat.status === 'reserved' ? styles.reservedSeat : null,
                                isSelected ? styles.selectedSeat : null,
                                pressed && !isDisabled ? styles.pressed : null,
                              ]}>
                              <Text
                                style={[
                                  styles.seatButtonText,
                                  isDisabled ? styles.disabledSeatText : null,
                                  isSelected ? styles.selectedSeatText : null,
                                ]}>
                                {seat.seat_number}
                              </Text>
                            </Pressable>
                            {verticalAisles.has(seatIndex + 1) ? <View style={styles.verticalAisle} /> : null}
                          </View>
                        );
                      })}
                    </View>
                  </View>
                  {horizontalAisles.has(row.row) ? <View style={styles.horizontalAisle} /> : null}
                </View>
              ))}
            </View>

            <View style={styles.exitColumn} />
          </View>

          <View style={styles.seatMapBottomRow}>
            <ExitChip visible={exitSet.has('bottom-left')} side="left" />
            <View style={styles.seatMapTopSpacer} />
            <ExitChip visible={exitSet.has('bottom-right')} side="right" />
          </View>

          <View style={styles.screenBottomWrap}>
            <View style={styles.screenArc} />
            <Text style={styles.screenLabel}>SCREEN THIS WAY</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.selectedSeatSummary}>
        <Text style={styles.selectedSeatSummaryLabel}>Selected</Text>
        <Text style={styles.selectedSeatSummaryValue}>
          {selectedSeatNumbers.length > 0 ? selectedSeatNumbers.join(', ') : 'Tap seats or type A1, A2'}
        </Text>
        <Text style={styles.selectedSeatSummaryCost}>
          Total: {formatCurrency(selectedSeatTotal)}
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.primaryAction,
          selectedSeatNumbers.length === 0 ? styles.primaryActionDisabled : null,
          pressed && selectedSeatNumbers.length > 0 ? styles.pressed : null,
        ]}
        accessibilityRole="button"
        accessibilityState={{ disabled: selectedSeatNumbers.length === 0 }}
        disabled={selectedSeatNumbers.length === 0}
        onPress={onProceedToBooking}>
        <Text style={styles.primaryActionText}>Proceed To Booking</Text>
      </Pressable>
    </View>
  );
}

function ExitChip({
  visible,
  side,
  compact = false,
}: {
  visible: boolean;
  side: 'left' | 'right';
  compact?: boolean;
}) {
  if (!visible) {
    return <View style={compact ? styles.exitChipSpacerCompact : styles.exitChipSpacer} />;
  }

  return (
    <View style={[styles.exitChip, compact ? styles.exitChipCompact : null]}>
      <MaterialIcons name={side === 'left' ? 'west' : 'east'} size={compact ? 12 : 14} color="#91721b" />
      <Text style={styles.exitChipText}>EXIT</Text>
    </View>
  );
}

function PaymentOptionButton({
  method,
  isSelected,
  onPress,
}: {
  method: PaymentMethod;
  isSelected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.optionButton,
        styles.paymentOptionButton,
        isSelected ? styles.optionButtonSelected : null,
        pressed ? styles.pressed : null,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Pay using ${method}`}
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}>
      <StripeLogo />
      {isSelected ? (
        <MaterialIcons name="check-circle" size={18} color={colors.textPrimary} style={styles.optionCheck} />
      ) : null}
    </Pressable>
  );
}

function StatusBadge({ label, tone }: { label: string; tone: 'pending' | 'success' }) {
  const color = tone === 'success' ? colors.success : colors.pending;
  return (
    <View style={[styles.statusBadge, { borderColor: color }]}>
      <Text style={[styles.statusBadgeText, { color }]}>{label}</Text>
    </View>
  );
}

function BookingMovieRow({
  booking,
  showTimeLabel,
}: {
  booking: BookingData;
  showTimeLabel: string | null;
}) {
  return (
    <View style={styles.confirmedMovieRow}>
      {booking.movie_poster ? (
        <Image
          source={{ uri: booking.movie_poster }}
          contentFit="cover"
          style={[styles.posterBase, styles.confirmedMoviePoster]}
        />
      ) : null}
      <View style={styles.confirmedMovieInfo}>
        {booking.movie_name ? (
          <Text style={styles.confirmedMovieTitle}>{booking.movie_name}</Text>
        ) : null}
        {showTimeLabel ? <Text style={styles.confirmedMovieTime}>{showTimeLabel}</Text> : null}
      </View>
    </View>
  );
}

function TicketMetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.ticketMetaLabel}>{label}</Text>
      <Text style={styles.ticketMetaValue}>{value}</Text>
    </View>
  );
}

function BookingSummaryCard({
  booking,
  selectedPaymentMethod,
  onPaymentMethodSelect,
  onPayPress,
}: {
  booking: BookingData;
  selectedPaymentMethod?: PaymentMethod;
  onPaymentMethodSelect: (method: PaymentMethod) => void;
  onPayPress: PaymentPressHandler;
}) {
  const showTimeLabel =
    typeof booking.show_timing_epoch === 'number'
      ? new Date(booking.show_timing_epoch * 1000).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      : null;

  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Booking Summary</Text>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Booking ID</Text>
        <Text style={styles.summaryValue}>{booking.booking_id}</Text>
      </View>
      <View style={styles.ticketCard}>
        <View style={styles.ticketHeaderRow}>
          <Text style={styles.ticketHeaderTitle}>Movie Ticket</Text>
          <StatusBadge label="PENDING" tone="pending" />
        </View>
        {booking.movie_name || booking.movie_poster || showTimeLabel ? (
          <BookingMovieRow booking={booking} showTimeLabel={showTimeLabel} />
        ) : (
          <TicketMetaRow label="Show ID" value={booking.show_id} />
        )}
        <TicketMetaRow label="Seats" value={booking.seat_numbers.join(', ')} />
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Ticket(s) price</Text>
        <Text style={styles.summaryValue}>{formatCurrency(booking.pricing.tickets_price)}</Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Convenience Fees</Text>
        <Text style={styles.summaryValue}>{formatCurrency(booking.pricing.convenience_fee)}</Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryTotalLabel}>Order Total</Text>
        <Text style={styles.summaryTotalValue}>{formatCurrency(booking.pricing.order_total)}</Text>
      </View>
      <View style={styles.paymentOptionsRow}>
        <PaymentOptionButton
          method="stripe"
          isSelected={selectedPaymentMethod === 'stripe' || !selectedPaymentMethod}
          onPress={() => onPaymentMethodSelect('stripe')}
        />
      </View>
      <Pressable
        style={({ pressed }) => [styles.primaryAction, pressed ? styles.pressed : null]}
        accessibilityRole="button"
        onPress={() => onPayPress(booking, 'stripe')}>
        <Text style={styles.primaryActionText}>Pay with STRIPE</Text>
      </Pressable>
    </View>
  );
}

function BookingConfirmationCard({ booking }: { booking: BookingData }) {
  const isConfirmed = isBookingConfirmed(booking);
  const showTimeLabel =
    typeof booking.show_timing_epoch === 'number'
      ? new Date(booking.show_timing_epoch * 1000).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      : null;

  return (
    <View style={styles.confirmationCard}>
      <View style={styles.confirmationHeader}>
        {
          isConfirmed ? (
            <>
            <MaterialIcons name="check-circle" size={26} color="#6DFF99" />
        <Text style={styles.confirmationTitle}>Booking Confirmed</Text>
            </>
          ) : 
          (
            <>
            <MaterialIcons name="error" size={26} color="#f1d900" />
        <Text style={styles.confirmationTitle}>Booking Pending</Text>
            </>
          )
        }
        
      </View>
      <Text style={styles.confirmationBookingId}>Booking ID: {booking.booking_id}</Text>
      <View style={styles.ticketCard}>
        <View style={styles.ticketHeaderRow}>
          <Text style={styles.ticketHeaderTitle}>Movie Ticket</Text>
          <StatusBadge
            label={isConfirmed ? 'CONFIRMED' : booking.status.toUpperCase()}
            tone={isConfirmed ? 'success' : 'pending'}
          />
        </View>
        {isConfirmed &&
        (booking.movie_name || booking.movie_poster || showTimeLabel) ? (
          <BookingMovieRow booking={booking} showTimeLabel={showTimeLabel} />
        ) : (
          <TicketMetaRow label="Show" value={booking.show_id} />
        )}
        <TicketMetaRow label="Seats" value={booking.seat_numbers.join(', ')} />
        <TicketMetaRow label="Paid" value={formatCurrency(booking.payment_info.payment_amount)} />
        <TicketMetaRow label="Method" value={booking.payment_info.payment_method.toUpperCase()} />
      </View>
    </View>
  );
}

export function IntentAttachment({
  attachment,
  selectedPaymentMethod,
  selectedSeatNumbers,
  onMoviePress,
  onShowPress,
  onSeatCountPress,
  onSeatToggle,
  onSeatProceed,
  onPaymentMethodSelect,
  onPaymentPress,
}: {
  attachment: ChatAttachment;
  selectedPaymentMethod?: PaymentMethod;
  selectedSeatNumbers: string[];
  onMoviePress: MoviePressHandler;
  onShowPress: ShowPressHandler;
  onSeatCountPress: SeatCountPressHandler;
  onSeatToggle: SeatToggleHandler;
  onSeatProceed: SeatProceedHandler;
  onPaymentMethodSelect: (method: PaymentMethod) => void;
  onPaymentPress: PaymentPressHandler;
}) {
  if (attachment.intent === 'search_all_movies') {
    return (
      <View style={styles.attachmentBlock}>
        {attachment.data.data.movies.map((movie) => (
          <MovieListCard key={movie.id} movie={movie} onPress={onMoviePress} />
        ))}
      </View>
    );
  }

  if (attachment.intent === 'movie_show_timetable') {
    const movie = attachment.data.movie_details.data.movie;
    const venues = flattenShows(attachment.data.show_timings.data);

    return (
      <View style={styles.attachmentBlock}>
        <View style={styles.showcaseHeader}>
          <Image
            source={movie.poster_url ? { uri: movie.poster_url } : null}
            contentFit="cover"
            style={[styles.posterBase, styles.showcasePoster]}
          />
          <View style={styles.showcaseInfo}>
            <Text style={styles.showcaseMovieTitle}>{movie.title}</Text>
            <Text style={styles.showcaseMovieDate}>
              Release date -{' '}
              {new Date(movie.release_date).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </Text>
            {movie.description ? (
              <Text style={styles.showcaseMovieDescription}>{movie.description}</Text>
            ) : null}
          </View>
        </View>
        <View style={styles.showcaseColumns}>
          {venues.map((venue) => (
            <View key={venue.id} style={styles.showcaseColumn}>
              <View style={styles.locationRow}>
                <MaterialIcons name="location-on" size={11} color="#FFFFFF" />
                <Text style={styles.locationText}>{venue.name}</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.ticketRow}
                keyboardShouldPersistTaps="handled">
                {venue.normalizedShows.map((show) => (
                  <TicketCard key={show.id} show={show} onPress={onShowPress} />
                ))}
              </ScrollView>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (attachment.intent === 'seat_selection') {
    return (
      <View style={styles.attachmentBlock}>
        <SeatSelectionCard show={attachment.data.show} onSeatCountPress={onSeatCountPress} />
      </View>
    );
  }

  if (attachment.intent === 'query_seats') {
    if (!attachment.data.data) {
      return null;
    }

    return (
      <View style={styles.attachmentBlock}>
        <SeatMapCard
          layout={attachment.data.data}
          selectedSeatNumbers={selectedSeatNumbers}
          onSeatToggle={onSeatToggle}
          onProceedToBooking={onSeatProceed}
        />
      </View>
    );
  }

  if (attachment.intent === 'query_seat_availability') {
    return (
      <View style={styles.attachmentBlock}>
        <View style={styles.seatAvailabilityCard}>
          <Text style={styles.seatAvailabilityValue}>{attachment.data.available_seats}</Text>
          <Text style={styles.seatAvailabilityLabel}>seats available</Text>
        </View>
      </View>
    );
  }

  if (attachment.intent === 'book_movie') {
    if (!attachment.data.data) {
      return null;
    }

    return (
      <View style={styles.attachmentBlock}>
        <BookingSummaryCard
          booking={attachment.data.data}
          selectedPaymentMethod={selectedPaymentMethod}
          onPaymentMethodSelect={onPaymentMethodSelect}
          onPayPress={onPaymentPress}
        />
      </View>
    );
  }

  if (!attachment.data.data) {
    return null;
  }

  return (
    <View style={styles.attachmentBlock}>
      <BookingConfirmationCard booking={attachment.data.data} />
    </View>
  );
}

const styles = StyleSheet.create({
  promptCard: {
    ...card,
    minHeight: 53,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  promptText: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '400',
  },
  messageBubble: {
    ...bubble,
    maxWidth: '90%',
  },
  userMessageBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.surface,
    marginLeft: 28,
  },
  assistantMessageBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceMuted,
    marginRight: 28,
  },
  messageText: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  attachmentBlock: {
    gap: spacing.md,
  },
  movieCard: {
    ...panel,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    borderRadius: card.borderRadius,
    backgroundColor: colors.surface,
  },
  posterBase: {
    aspectRatio: 2 / 3,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.panel,
  },
  moviePoster: {
    width: 96,
  },
  movieCardContent: {
    flex: 1,
    minWidth: 0,
  },
  movieTitle: {
    ...type.title,
    color: colors.textPrimary,
  },
  movieReleaseDate: {
    ...type.caption,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '300',
    marginTop: spacing.xs,
  },
  movieDescription: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '300',
    marginTop: spacing.sm,
  },
  movieArrowWrap: {
    alignSelf: 'center',
  },
  movieArrowButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#160021',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  showcaseHeader: {
    ...panel,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    borderRadius: card.borderRadius,
    backgroundColor: colors.surface,
  },
  showcasePoster: {
    width: 120,
  },
  showcaseInfo: {
    flex: 1,
    minWidth: 0,
  },
  showcaseMovieTitle: {
    ...type.title,
    color: colors.textPrimary,
  },
  showcaseMovieDate: {
    ...type.caption,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '300',
    marginTop: spacing.xs,
  },
  showcaseMovieDescription: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '300',
    marginTop: spacing.sm,
  },
  showcaseColumns: {
    gap: 14,
    marginTop: 14,
  },
  showcaseColumn: {
    width: '100%',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
    marginLeft: 2,
  },
  locationText: {
    color: '#FFFFFF',
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  ticketRow: {
    gap: 12,
    paddingRight: 14,
  },
  ticketShell: {
    position: 'relative',
    width: 112,
    height: 56,
    justifyContent: 'center',
  },
  ticketCardFrame: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  ticketMainTop: {
    height: TICKET_NOTCH_TOP,
    backgroundColor: '#FBFBFD',
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
    borderLeftWidth: 3,
    borderRightWidth: 3,
  },
  ticketNotchBand: {
    height: TICKET_NOTCH_RADIUS * 2,
    flexDirection: 'row',
  },
  ticketNotch: {
    width: TICKET_NOTCH_RADIUS,
    height: TICKET_NOTCH_RADIUS * 2,
    overflow: 'hidden',
  },
  ticketNotchRing: {
    position: 'absolute',
    borderWidth: TICKET_NOTCH_RING,
    borderColor: '#FBFBFD',
    backgroundColor: 'transparent',
  },
  ticketNotchFill: {
    flex: 1,
    backgroundColor: '#FBFBFD',
  },
  ticketMainBottom: {
    height: TICKET_MAIN_HEIGHT - TICKET_NOTCH_TOP - TICKET_NOTCH_RADIUS * 2,
    backgroundColor: '#FBFBFD',
    borderLeftWidth: 3,
    borderRightWidth: 3,
  },
  ticketMain: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: TICKET_MAIN_HEIGHT,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 5,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketStub: {
    height: 18,
    borderBottomLeftRadius: radius.sm,
    borderBottomRightRadius: radius.sm,
    backgroundColor: '#F1F1F6',
    borderTopWidth: 1,
    borderTopColor: 'rgba(90, 90, 90, 0.3)',
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketTime: {
    color: '#5A5A5A',
    fontSize: 13,
    lineHeight: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  ticketFormatText: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
    letterSpacing: 0.25,
    textAlign: 'center',
  },
  gradientTextMask: {
    opacity: 0,
  },
  ticketPrice: {
    color: '#2F2F38',
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '800',
    letterSpacing: 0.15,
    textAlign: 'center',
  },
  seatAvailabilityCard: {
    ...card,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
  },
  seatAvailabilityValue: {
    color: '#FFFFFF',
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '600',
  },
  seatAvailabilityLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 18,
    marginTop: 4,
  },
  seatMapCard: {
    ...card,
    backgroundColor: colors.surfaceDark,
    gap: spacing.md,
  },
  seatMapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  seatMapHeaderInfo: {
    flex: 1,
    minWidth: 0,
  },
  seatMapSubtitle: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 13,
    lineHeight: 17,
    marginTop: 4,
  },
  availableSeatCount: {
    color: '#A8F6B9',
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
    marginTop: 8,
  },
  seatPriceBadge: {
    borderRadius: 14,
    backgroundColor: 'rgba(32, 0, 48, 0.34)',
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignItems: 'flex-end',
  },
  seatPriceLabel: {
    ...type.caption,
    color: 'rgba(255, 255, 255, 0.66)',
  },
  seatPriceValue: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  seatLegendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.sm,
  },
  legendItem: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSwatch: {
    width: 14,
    height: 14,
    borderRadius: 4,
  },
  legendAvailable: {
    backgroundColor: '#2FAE57',
  },
  legendSelected: {
    backgroundColor: '#72D7FF',
  },
  legendReserved: {
    backgroundColor: '#E2A546',
  },
  legendBooked: {
    backgroundColor: '#564266',
  },
  legendText: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 15,
  },
  seatMapScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  seatMapViewport: {
    flexGrow: 1,
    gap: spacing.md,
  },
  seatMapTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  seatMapTopSpacer: {
    flex: 1,
    minHeight: 1,
  },
  screenBottomWrap: {
    alignItems: 'center',
    marginTop: 4,
  },
  screenArc: {
    width: '88%',
    height: 38,
    borderTopLeftRadius: 180,
    borderTopRightRadius: 180,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: 'rgba(255, 255, 255, 0.68)',
    opacity: 0.95,
  },
  screenLabel: {
    color: 'rgba(255, 255, 255, 0.76)',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: -2,
  },
  seatGridShell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  exitColumn: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatGrid: {
    flex: 1,
    gap: 10,
    minWidth: 0,
  },
  seatRowWrap: {
    gap: 10,
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowLabel: {
    width: 16,
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  seatRowSeats: {
    flexDirection: 'row',
    gap: 8,
  },
  seatCell: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seatButton: {
    width: 46,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: 4,
  },
  vipSeat: {
    backgroundColor: '#202f0900',
    borderColor: '#7AF09A',
    borderWidth:2
  },
  regularSeat: {
    backgroundColor: '#2fae5700',
    borderColor: '#72E08F',
    borderWidth:2
  },
  reservedSeat : {
    backgroundColor: '#717171',
    borderColor: '#717171',
  },
  bookedSeat: {
   backgroundColor: '#717171',
    borderColor: '#717171',
  },
  selectedSeat: {
    backgroundColor: '#72E08F',
    borderColor: '#72E08F',
  },
  seatButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '700',
    letterSpacing: 0.15,
  },
  disabledSeatText: {
    color: 'rgba(255, 255, 255, 0.72)',
  },
  selectedSeatText: {
    color: '#123C52',
  },
  seatMapBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  selectedSeatSummary: {
    ...panel,
    backgroundColor: 'rgba(32, 0, 48, 0.32)',
  },
  selectedSeatSummaryLabel: {
    ...type.caption,
    color: colors.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  selectedSeatSummaryValue: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  selectedSeatSummaryCost: {
    color: '#A8F6B9',
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
    marginTop: 6,
  },
  verticalAisle: {
    width: 18,
    height: 2,
    marginHorizontal: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  horizontalAisle: {
    height: 14,
    marginLeft: 28,
    marginRight: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  exitChip: {
    minWidth: 60,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 215, 104, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 104, 0)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  exitChipCompact: {
    minWidth: 52,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  exitChipText: {
    color: '#ff6600',
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  exitChipSpacer: {
    minWidth: 60,
    height: 30,
  },
  exitChipSpacerCompact: {
    minWidth: 52,
    height: 28,
  },
  summaryCard: {
    ...card,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  summaryTitle: {
    ...type.heading,
    color: colors.textPrimary,
  },
  seatSelectionSubtitle: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 14,
    lineHeight: 18,
  },
  seatOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 6,
  },
  optionButton: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.optionBorder,
    backgroundColor: colors.optionSurface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  optionButtonSelected: {
    borderWidth: 2,
    borderColor: colors.textPrimary,
  },
  optionCheck: {
    position: 'absolute',
    right: spacing.md,
  },
  pressed: pressedFeedback,
  seatOption: {
    minWidth: 48,
  },
  seatOptionText: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  summaryLabel: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 14,
    lineHeight: 18,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 18,
    flexShrink: 1,
    textAlign: 'right',
  },
  summaryDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  summaryTotalLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
  },
  summaryTotalValue: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
  },
  paymentOptionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  paymentOptionButton: {
    flex: 1,
    flexDirection: 'row',
  },
  logoWrap: {
    minHeight: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stripeText: {
    color: colors.textPrimary,
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '900',
    textTransform: 'lowercase',
    letterSpacing: -0.7,
  },
  primaryAction: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.buttonPrimary,
    alignItems: 'center',
    paddingVertical: 14,
  },
  primaryActionDisabled: disabledLook,
  primaryActionText: {
    color: colors.accentText,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
  },
  confirmationCard: {
    ...card,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  confirmationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confirmationTitle: {
    ...type.heading,
    color: colors.textPrimary,
  },
  confirmationBookingId: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 18,
  },
  ticketCard: {
    ...panel,
    backgroundColor: colors.panel,
    gap: 10,
  },
  ticketHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketHeaderTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
  },
  statusBadge: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  statusBadgeText: {
    ...type.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  ticketMetaLabel: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 13,
    lineHeight: 16,
  },
  ticketMetaValue: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 16,
    flexShrink: 1,
    textAlign: 'right',
  },
  confirmedMovieRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  confirmedMoviePoster: {
    width: 64,
  },
  confirmedMovieInfo: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  confirmedMovieTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  confirmedMovieTime: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '500',
  },
});


