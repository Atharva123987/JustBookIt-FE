import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ShowVenue } from '@/services/ai-chat';

import { colors, panel, pressedFeedback, radius, spacing, type } from './tokens';
import { ShowPressHandler, ShowWithFormat } from './types';
import { flattenShows, getAccentColor } from './utils';

/**
 * "Available shows" section of the showtimes card.
 *
 * Layout: a day strip on top, then one panel per theatre. Inside a theatre the shows
 * are grouped by format; each show is a small film-frame chip (sprocket holes along
 * the top and bottom edge) with the time, a time-of-day glyph and a format stripe.
 */

type DayGroup = { key: string; label: string; sublabel: string; date: Date };

const SPROCKETS = [0, 1, 2, 3, 4];

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function dayLabels(date: Date): { label: string; sublabel: string } {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'short' });
  const dayMonth = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  if (dayKey(date) === dayKey(today)) {
    return { label: 'Today', sublabel: dayMonth };
  }
  if (dayKey(date) === dayKey(tomorrow)) {
    return { label: 'Tomorrow', sublabel: dayMonth };
  }
  return { label: weekday, sublabel: dayMonth };
}

function dayPart(date: Date): { icon: 'wb-sunny' | 'wb-twilight' | 'nights-stay'; label: string } {
  const hour = date.getHours();
  if (hour < 16) {
    return { icon: 'wb-sunny', label: 'Matinee' };
  }
  if (hour < 19) {
    return { icon: 'wb-twilight', label: 'Evening' };
  }
  return { icon: 'nights-stay', label: 'Night' };
}

function formatTime(date: Date) {
  const parts = date
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    .split(/\s/);
  return { clock: parts[0], meridiem: parts[1] ?? '' };
}

function ShowChip({ show, onPress }: { show: ShowWithFormat; onPress: ShowPressHandler }) {
  const date = new Date(show.show_timing);
  const { clock, meridiem } = formatTime(date);
  const part = dayPart(date);
  const accent = getAccentColor(show.format);

  return (
    <Pressable
      style={({ pressed }) => [styles.chip, pressed ? pressedFeedback : null]}
      accessibilityRole="button"
      accessibilityLabel={`${clock} ${meridiem} ${show.format} show, ${part.label}`}
      onPress={() => onPress(show)}>
      <View style={[styles.chipStripe, { backgroundColor: accent }]} />
      <View style={styles.chipBody}>
        <View style={styles.sprocketRow}>
          {SPROCKETS.map((index) => (
            <View key={index} style={styles.sprocket} />
          ))}
        </View>
        <View style={styles.chipTimeRow}>
          <Text style={styles.chipClock} numberOfLines={1}>
            {clock}
          </Text>
          <Text style={styles.chipMeridiem}>{meridiem}</Text>
        </View>
        <View style={styles.chipMetaRow}>
          <MaterialIcons name={part.icon} size={11} color="#5A5A5A" />
          <Text style={[styles.chipFormat, { color: accent }]} numberOfLines={1}>
            {show.format}
          </Text>
        </View>
        <View style={styles.sprocketRow}>
          {SPROCKETS.map((index) => (
            <View key={index} style={styles.sprocket} />
          ))}
        </View>
      </View>
    </Pressable>
  );
}

export function ShowtimesSection({
  venues,
  onShowPress,
}: {
  venues: ShowVenue[];
  onShowPress: ShowPressHandler;
}) {
  const flattened = useMemo(() => flattenShows(venues), [venues]);

  const days = useMemo<DayGroup[]>(() => {
    const byKey = new Map<string, DayGroup>();
    flattened.forEach((venue) =>
      venue.normalizedShows.forEach((show) => {
        const date = new Date(show.show_timing);
        const key = dayKey(date);
        if (!byKey.has(key)) {
          byKey.set(key, { key, date, ...dayLabels(date) });
        }
      })
    );
    return [...byKey.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [flattened]);

  const [pickedDay, setPickedDay] = useState<string | undefined>(undefined);
  const activeDay = days.find((day) => day.key === pickedDay)?.key ?? days[0]?.key;

  const theatres = flattened
    .map((venue) => {
      const shows = venue.normalizedShows
        .filter((show) => dayKey(new Date(show.show_timing)) === activeDay)
        .sort((a, b) => new Date(a.show_timing).getTime() - new Date(b.show_timing).getTime());
      return { venue, shows };
    })
    .filter((theatre) => theatre.shows.length > 0);

  if (days.length === 0) {
    return (
      <View style={styles.emptyPanel}>
        <MaterialIcons name="event-busy" size={18} color={colors.textSecondary} />
        <Text style={styles.emptyText}>No upcoming shows nearby.</Text>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>Available shows</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dayStrip}
        keyboardShouldPersistTaps="handled">
        {days.map((day) => {
          const isActive = day.key === activeDay;
          return (
            <Pressable
              key={day.key}
              accessibilityRole="button"
              accessibilityLabel={`Shows for ${day.label} ${day.sublabel}`}
              accessibilityState={{ selected: isActive }}
              onPress={() => setPickedDay(day.key)}
              style={({ pressed }) => [
                styles.dayPill,
                isActive ? styles.dayPillActive : null,
                pressed ? pressedFeedback : null,
              ]}>
              <Text style={[styles.dayLabel, isActive ? styles.dayLabelActive : null]}>
                {day.label}
              </Text>
              <Text style={[styles.daySublabel, isActive ? styles.daySublabelActive : null]}>
                {day.sublabel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {theatres.map(({ venue, shows }) => (
        <View key={venue.id} style={styles.theatrePanel}>
          <View style={styles.theatreHeader}>
            <View style={styles.theatreIcon}>
              <MaterialIcons name="theaters" size={16} color={colors.textPrimary} />
            </View>
            <View style={styles.theatreInfo}>
              <Text style={styles.theatreName} numberOfLines={1}>
                {venue.name}
              </Text>
              {venue.address ? (
                <Text style={styles.theatreAddress} numberOfLines={1}>
                  {venue.address}
                </Text>
              ) : null}
            </View>
            <View style={styles.pricePill}>
              <Text style={styles.priceText}>{shows[0].price_label}</Text>
            </View>
          </View>

          <View style={styles.chipGrid}>
            {shows.map((show) => (
              <ShowChip key={show.id} show={show} onPress={onShowPress} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  sectionLabel: {
    ...type.caption,
    color: colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  dayStrip: {
    gap: spacing.sm,
  },
  dayPill: {
    minWidth: 76,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.optionBorder,
    backgroundColor: colors.optionSurface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  dayPillActive: {
    backgroundColor: colors.buttonPrimary,
    borderColor: colors.buttonPrimary,
  },
  dayLabel: {
    ...type.label,
    color: colors.textPrimary,
  },
  dayLabelActive: {
    color: colors.accentText,
  },
  daySublabel: {
    ...type.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  daySublabelActive: {
    color: colors.accentText,
  },
  theatrePanel: {
    ...panel,
    borderRadius: radius.lg,
    backgroundColor: colors.panel,
    gap: spacing.md,
  },
  theatreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  theatreIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.optionSurface,
    borderWidth: 1,
    borderColor: colors.optionBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  theatreInfo: {
    flex: 1,
    minWidth: 0,
  },
  theatreName: {
    ...type.label,
    color: colors.textPrimary,
  },
  theatreAddress: {
    ...type.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  pricePill: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.optionBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  priceText: {
    ...type.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    width: 92,
    flexDirection: 'row',
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: '#FBFBFD',
  },
  chipStripe: {
    width: 4,
  },
  chipBody: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 5,
    gap: 3,
  },
  sprocketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sprocket: {
    width: 6,
    height: 3,
    borderRadius: 1,
    backgroundColor: colors.panel,
  },
  chipTimeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 2,
  },
  chipClock: {
    color: '#2F2F38',
    fontSize: 17,
    lineHeight: 20,
    fontWeight: '700',
  },
  chipMeridiem: {
    color: '#5A5A5A',
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '600',
  },
  chipMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  chipFormat: {
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  emptyPanel: {
    ...panel,
    borderRadius: radius.lg,
    backgroundColor: colors.panel,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    ...type.body,
    color: colors.textSecondary,
  },
});
