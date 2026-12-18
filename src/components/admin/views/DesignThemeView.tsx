import React, { useState } from 'react';
import { Eye, RotateCcw, Save, Send } from 'lucide-react';
import type { AtmosphereId, AtmosphereThemeTokens, CmsConfig, DesignSystemConfig } from '../../../types';

interface DesignThemeViewProps {
  tab: string;
  cmsDraft: CmsConfig;
  designDraft: DesignSystemConfig;
  onChangeDesignDraft: (next: DesignSystemConfig) => void;
  onSaveDesignDraft: () => Promise<void>;
  onPublishDesign: (note?: string) => Promise<void>;
  onResetTheme: (scope: AtmosphereId | 'all') => Promise<void>;
  onPreviewDraft: (cms: CmsConfig, design: DesignSystemConfig) => void;
}

const PRESETS: { name: string; morningAccent: string; morningBg: string; eveningBg: string; eveningAccent: string; nightBg: string; nightAccent: string }[] = [
  { name: 'Jiangnan Botanical', morningBg: '#f5f3ee', morningAccent: '#214e3f', eveningBg: '#1c1419', eveningAccent: '#cf8250', nightBg: '#0b1211', nightAccent: '#d5b882' },
  { name: 'Celadon & Terracotta', morningBg: '#f4f0e8', morningAccent: '#365a4e', eveningBg: '#231715', eveningAccent: '#d4704c', nightBg: '#111618', nightAccent: '#c9a66b' },
  { name: 'Plum & Antique Gold', morningBg: '#f7f2f4', morningAccent: '#5f2d45', eveningBg: '#1d121d', eveningAccent: '#d3a25f', nightBg: '#120d14', nightAccent: '#dfb97e' },
  { name: 'Cobalt & Warm Cream', morningBg: '#f7f4ee', morningAccent: '#1d3c73', eveningBg: '#121927', eveningAccent: '#e2814c', nightBg: '#0b101a', nightAccent: '#7dc7d6' },
];

export const DesignThemeView: React.FC<DesignThemeViewProps> = ({
  tab,
  cmsDraft,
  designDraft,
  onChangeDesignDraft,
  onSaveDesignDraft,
  onPublishDesign,
  onResetTheme,
  onPreviewDraft,
}) => {
  const [activeTheme, setActiveTheme] = useState<AtmosphereId>('morning');
  const tokens = designDraft.themes[activeTheme];
  const cardCls =
    'rounded-[22px] border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#14191c]';

  const updateToken = <K extends keyof AtmosphereThemeTokens>(key: K, val: AtmosphereThemeTokens[K]) => {
    onChangeDesignDraft({
      ...designDraft,
      themes: {
        ...designDraft.themes,
        [activeTheme]: { ...tokens, [key]: val },
      },
    });
  };

  const applyPreset = (p: typeof PRESETS[number]) => {
    onChangeDesignDraft({
      ...designDraft,
      activePreset: p.name,
      themes: {
        ...designDraft.themes,
        morning: { ...designDraft.themes.morning, bgCanvas: p.morningBg, accentPrimary: p.morningAccent, accentHover: p.morningAccent },
        evening: { ...designDraft.themes.evening, bgCanvas: p.eveningBg, accentPrimary: p.eveningAccent, accentHover: p.eveningAccent },
        night: { ...designDraft.themes.night, bgCanvas: p.nightBg, accentPrimary: p.nightAccent, accentHover: p.nightAccent },
      },
    });
  };

  const ColorField = ({ label, prop }: { label: string; prop: keyof AtmosphereThemeTokens }) => (
    <div className="flex items-center justify-between gap-2 rounded-[14px] border border-neutral-200 px-3 py-2 dark:border-neutral-800">
      <span className="text-xs font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={String(tokens[prop])}
          onChange={(e) => updateToken(prop, e.target.value as AtmosphereThemeTokens[typeof prop])}
          className="w-20 bg-transparent text-right font-mono-tabular text-[11px] focus:outline-none"
        />
        <input
          type="color"
          value={String(tokens[prop])}
          onChange={(e) => updateToken(prop, e.target.value as AtmosphereThemeTokens[typeof prop])}
          className="h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Design &amp; Time-Based Theme Control Center</h2>
          <p className="text-xs text-neutral-500">
            Configure all 4 live atmosphere themes and circular-first component styling (zero arch shapes).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onResetTheme(activeTheme)}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium dark:border-neutral-700 dark:bg-[#14191c] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset {activeTheme}
          </button>
          <button
            type="button"
            onClick={onSaveDesignDraft}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium dark:border-neutral-700 dark:bg-[#14191c] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => onPreviewDraft(cmsDraft, designDraft)}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" /> Preview Live
          </button>
          <button
            type="button"
            onClick={() => onPublishDesign(`Published ${designDraft.activePreset} theme update`)}
            className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-5 py-2 text-xs font-semibold text-white dark:bg-teal-600 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" /> Publish Live
          </button>
        </div>
      </div>

      {/* Curated Palettes */}
      {(tab === 'design_palette' || tab === 'design_themes') && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => applyPreset(p)}
              className={`rounded-[20px] border p-4 text-left transition-all cursor-pointer ${
                designDraft.activePreset === p.name
                  ? 'border-teal-600 bg-teal-50/60 dark:bg-teal-950/30'
                  : 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#14191c]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {[p.morningBg, p.morningAccent, p.eveningAccent, p.nightBg, p.nightAccent].map((hex, idx) => (
                  <span key={idx} className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: hex }} />
                ))}
              </div>
              <p className="mt-2.5 text-xs font-semibold">{p.name}</p>
            </button>
          ))}
        </div>
      )}

      {/* 4 Time-Based Theme Editors */}
      {(tab === 'design_palette' || tab === 'design_themes') && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className={`${cardCls} lg:col-span-7 space-y-4`}>
            <div className="flex flex-wrap gap-1.5">
              {(['morning', 'afternoon', 'evening', 'night'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTheme(id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                    activeTheme === id
                      ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                      : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
                  }`}
                >
                  {id}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <ColorField label="Canvas Background" prop="bgCanvas" />
              <ColorField label="Surface Background" prop="bgSurface" />
              <ColorField label="Elevated Card BG" prop="bgElevated" />
              <ColorField label="Primary Accent" prop="accentPrimary" />
              <ColorField label="Accent Hover" prop="accentHover" />
              <ColorField label="Text on Accent" prop="accentOnPrimary" />
              <ColorField label="Primary Ink" prop="inkPrimary" />
              <ColorField label="Secondary Ink" prop="inkSecondary" />
              <ColorField label="Border Hairline" prop="borderHairline" />
              <ColorField label="Navigation Surface" prop="navSolid" />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <input
                value={tokens.heroTitle}
                onChange={(e) => updateToken('heroTitle', e.target.value)}
                placeholder="Theme Hero Headline"
                className="w-full rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
              />
              <textarea
                rows={2}
                value={tokens.heroSubtitle}
                onChange={(e) => updateToken('heroSubtitle', e.target.value)}
                placeholder="Theme Hero Subtitle"
                className="w-full rounded-[16px] border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
              />
            </div>
          </div>

          {/* Live Theme Card Preview */}
          <div className="lg:col-span-5">
            <div
              className="rounded-[28px] border p-6 shadow-md transition-colors"
              style={{
                backgroundColor: tokens.bgCanvas,
                borderColor: tokens.borderHairline,
                color: tokens.inkPrimary,
              }}
            >
              <span
                className="inline-flex rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                style={{ backgroundColor: tokens.accentTint, color: tokens.accentPrimary }}
              >
                {activeTheme} Live Preview
              </span>
              <h3 className="mt-4 font-display text-2xl leading-tight">{tokens.heroTitle}</h3>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: tokens.inkSecondary }}>
                {tokens.heroSubtitle}
              </p>

              <div
                className="mt-5 p-4 border"
                style={{
                  backgroundColor: tokens.bgElevated,
                  borderColor: tokens.borderHairline,
                  borderRadius: `${designDraft.cardRadius}px`,
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-14 w-14 shrink-0 rounded-full border border-dashed p-1 flex items-center justify-center"
                    style={{ borderColor: tokens.accentPrimary }}
                  >
                    <div className="h-full w-full rounded-full" style={{ backgroundColor: tokens.accentTint }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Jasmine Tea-Smoked Duck</p>
                    <p className="text-[11px]" style={{ color: tokens.inkMuted }}>$54.00 · Signature Plate</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="mt-4 w-full py-2.5 text-xs font-semibold"
                  style={{
                    backgroundColor: tokens.accentPrimary,
                    color: tokens.accentOnPrimary,
                    borderRadius: `${designDraft.buttonRadius}px`,
                  }}
                >
                  Sample Primary Button
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Typography, Layout & Circular Component Controls */}
      {(tab === 'design_typography' || tab === 'design_components') && (
        <div className={`${cardCls} grid grid-cols-1 gap-6 md:grid-cols-2`}>
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Component Geometry &amp; Circular Identity</h3>
            <div>
              <label className="text-xs text-neutral-500">Card Radius: {designDraft.cardRadius}px</label>
              <input
                type="range"
                min={12}
                max={44}
                value={designDraft.cardRadius}
                onChange={(e) => onChangeDesignDraft({ ...designDraft, cardRadius: Number(e.target.value) })}
                className="mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-xs text-neutral-500">Button Radius: {designDraft.buttonRadius}px (999 = Capsule)</label>
              <input
                type="range"
                min={8}
                max={999}
                value={designDraft.buttonRadius}
                onChange={(e) => onChangeDesignDraft({ ...designDraft, buttonRadius: Number(e.target.value) })}
                className="mt-1 w-full"
              />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={designDraft.decorativeRings}
                onChange={(e) => onChangeDesignDraft({ ...designDraft, decorativeRings: e.target.checked })}
              />
              Show complete concentric hero rings (strictly no arches/half-rings)
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={designDraft.animationsEnabled}
                onChange={(e) => onChangeDesignDraft({ ...designDraft, animationsEnabled: e.target.checked })}
              />
              Enable subtle motion &amp; orbital animations
            </label>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Card Style &amp; Spacing</h3>
            <div className="flex flex-wrap gap-2">
              {(['elevated', 'outlined', 'soft'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onChangeDesignDraft({ ...designDraft, cardVariant: v })}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                    designDraft.cardVariant === v ? 'bg-neutral-900 text-white dark:bg-teal-600' : 'border border-neutral-200 dark:border-neutral-700'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {(['circle', 'mixed', 'rounded'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onChangeDesignDraft({ ...designDraft, imageStyle: v })}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                    designDraft.imageStyle === v ? 'bg-neutral-900 text-white dark:bg-teal-600' : 'border border-neutral-200 dark:border-neutral-700'
                  }`}
                >
                  {v} Images
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
