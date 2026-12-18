import React, { useEffect, useState } from 'react';
import { CalendarDays, Check, Clock, Users } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { ASSETS } from '../lib/assets';
import type { DiningTable, Reservation, RestaurantSettings, UserProfile } from '../types';

interface ReservationViewProps {
  settings: RestaurantSettings;
  user: UserProfile | null;
  token: string | null;
  onReservationCreated: (res: Reservation) => void;
}

interface SlotInfo {
  time: string;
  available: boolean;
  remainingTables: number;
}

const ZONES: (DiningTable['zone'] | 'No Preference')[] = [
  'No Preference',
  'Main Room',
  'Bamboo Courtyard',
  'Tea Counter',
  'Private Salon',
];

const todayIso = () => new Date().toISOString().slice(0, 10);

export const ReservationView: React.FC<ReservationViewProps> = ({
  settings,
  user,
  token,
  onReservationCreated,
}) => {
  const [date, setDate] = useState(todayIso());
  const [guests, setGuests] = useState(2);
  const [selectedTime, setSelectedTime] = useState('');
  const [zonePreference, setZonePreference] = useState<DiningTable['zone'] | 'No Preference'>('No Preference');
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [occasion, setOccasion] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  useEffect(() => {
    if (user) {
      if (!guestName) setGuestName(user.name);
      if (!guestEmail) setGuestEmail(user.email);
      if (!guestPhone) setGuestPhone(user.phone);
    }
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    const loadAvailability = async () => {
      setLoadingSlots(true);
      try {
        const res = await apiRequest<{ slots: SlotInfo[] }>(
          `/api/reservations/availability?date=${encodeURIComponent(date)}&guests=${guests}`
        );
        if (!cancelled) {
          setSlots(res.slots);
          if (!selectedTime || !res.slots.some((s) => s.time === selectedTime && s.available)) {
            const firstAvail = res.slots.find((s) => s.available);
            setSelectedTime(firstAvail ? firstAvail.time : '');
          }
        }
      } catch {
        if (!cancelled) setSlots([]);
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    };
    loadAvailability();
    return () => {
      cancelled = true;
    };
  }, [date, guests]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime) {
      setError('Please select an available seating time.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const created = await apiRequest<Reservation>('/api/reservations', {
        method: 'POST',
        token,
        body: JSON.stringify({
          guestName,
          guestEmail,
          guestPhone,
          date,
          time: selectedTime,
          guests,
          zonePreference,
          occasion: occasion.trim() || undefined,
          specialRequests: specialRequests.trim() || undefined,
        }),
      });
      setConfirmed(created);
      onReservationCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 sm:px-8 lg:px-12 lg:pt-32">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-stretch">
        {/* Left editorial column */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-8">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              Table Reservations
            </p>
            <h1 className="mt-2 font-display text-[clamp(2.3rem,4vw,3.6rem)] leading-[1.06] font-normal text-[var(--ink-primary)]">
              Reserve your seating in the courtyard.
            </h1>
            <p className="mt-4 text-sm leading-[1.75] text-[var(--ink-secondary)]">
              Choose between our sunlit Bamboo Courtyard, intimate Tea Counter, quiet Main Room, or
              the Private Salon for celebrations up to twelve guests.
            </p>
          </div>

          <div className="overflow-hidden">
            <img
              src={ASSETS.diningRoom}
              alt="Sù Yán dining room overlooking the bamboo garden"
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover rounded-[42px_14px_42px_14px]"
            />
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--ink-muted)]">
              <span>{settings.address}</span>
              <span>{settings.phone}</span>
            </div>
          </div>
        </div>

        {/* Right booking module */}
        <div className="lg:col-span-7 rounded-[38px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-10">
          {confirmed ? (
            <div className="py-8">
              <div className="inline-flex h-12 w-12 items-center justify-center bg-[var(--accent-primary)] text-[var(--accent-on-primary)]">
                <Check className="h-5 w-5" />
              </div>
              <p className="mt-5 font-mono-tabular text-xs text-[var(--accent-primary)]">
                Confirmation {confirmed.confirmationCode}
              </p>
              <h2 className="mt-2 font-display text-4xl font-normal text-[var(--ink-primary)]">
                We look forward to hosting you, {confirmed.guestName.split(' ')[0]}.
              </h2>
              <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-[var(--border-hairline)] py-6 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-[var(--ink-muted)]">Date</dt>
                  <dd className="mt-1 font-mono-tabular font-medium">{confirmed.date}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--ink-muted)]">Time</dt>
                  <dd className="mt-1 font-mono-tabular font-medium">{confirmed.time}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--ink-muted)]">Guests</dt>
                  <dd className="mt-1 font-mono-tabular font-medium">{confirmed.guests}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--ink-muted)]">Space</dt>
                  <dd className="mt-1 font-medium">{confirmed.zonePreference}</dd>
                </div>
              </dl>
              <p className="mt-5 text-xs text-[var(--ink-muted)]">
                A confirmation copy has been registered under {confirmed.guestEmail}.
              </p>
              <button
                type="button"
                onClick={() => setConfirmed(null)}
                className="mt-8 border border-[var(--border-strong)] px-5 py-2.5 text-xs font-medium hover:bg-[var(--bg-surface)] cursor-pointer"
              >
                Book Another Table
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)] mb-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                    <span>Date</span>
                  </label>
                  <input
                    required
                    type="date"
                    min={todayIso()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm font-mono-tabular focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)] mb-1.5">
                    <Users className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                    <span>Party Size</span>
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Time slots */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)] mb-2">
                  <Clock className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  <span>Available Seatings</span>
                </label>
                {loadingSlots ? (
                  <p className="text-xs text-[var(--ink-muted)] py-3">Checking live table availability...</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {slots.map((slot) => {
                      const active = selectedTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedTime(slot.time)}
                          className={`rounded-full border py-2 text-xs font-mono-tabular transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {slot.time}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Seating zone */}
              <div>
                <label className="block text-xs font-medium text-[var(--ink-primary)] mb-2">
                  Preferred Space
                </label>
                <div className="flex flex-wrap gap-2">
                  {ZONES.map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setZonePreference(z)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        zonePreference === z
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {z}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guest details */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[var(--border-hairline)] pt-5">
                <div>
                  <label className="block text-xs font-medium mb-1">Full name</label>
                  <input
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Email</label>
                  <input
                    required
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Phone</label>
                  <input
                    required
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Occasion (optional)</label>
                  <input
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    placeholder="Anniversary, tea tasting, business dinner..."
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Special requests</label>
                  <input
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Allergies, quiet table, high chair..."
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
              </div>

              {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[var(--accent-primary)] py-3.5 text-sm font-medium text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Confirming reservation...' : 'Confirm Table Reservation'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
