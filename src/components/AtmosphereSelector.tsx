import React from 'react';
import { Clock, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import { ATMOSPHERE_META, useTheme } from '../context/ThemeContext';
import type { ThemePreference } from '../types';

const OPTIONS: { value: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'auto', label: 'Auto', icon: Clock },
  { value: 'morning', label: 'Morning', icon: Sunrise },
  { value: 'afternoon', label: 'Afternoon', icon: Sun },
  { value: 'evening', label: 'Evening', icon: Sunset },
  { value: 'night', label: 'Night', icon: Moon },
];

interface AtmosphereSelectorProps {
  compact?: boolean;
}

export const AtmosphereSelector: React.FC<AtmosphereSelectorProps> = ({ compact = false }) => {
  const { preference, atmosphere, localTimeLabel, setPreference } = useTheme();
  const currentMeta = ATMOSPHERE_META[atmosphere];

  if (compact) {
    return (
      <div
        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1 atmosphere-transition"
        role="group"
        aria-label="Atmosphere theme selector"
      >
        {OPTIONS.map(({ value, label, icon: Icon }) => {
          const active = preference === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setPreference(value)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
              title={value === 'auto' ? `Follow local time (${localTimeLabel})` : ATMOSPHERE_META[value].moodLine}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rounded-[32px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/85 px-6 py-5 sm:px-8 atmosphere-transition backdrop-blur-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] font-sc text-base text-[var(--accent-primary)]"
            style={{ background: 'var(--accent-tint)' }}
          >
            {currentMeta.chineseLabel}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
              <span className="font-medium text-[var(--ink-primary)]">{currentMeta.label} Atmosphere</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{localTimeLabel}</span>
              {preference === 'auto' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Synced to local time</span>
                </>
              )}
            </div>
            <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{currentMeta.moodLine}</p>
          </div>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
          role="group"
          aria-label="Choose visual atmosphere"
        >
          {OPTIONS.map(({ value, label, icon: Icon }) => {
            const active = preference === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setPreference(value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                  active
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
