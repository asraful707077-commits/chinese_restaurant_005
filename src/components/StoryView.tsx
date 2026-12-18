import React from 'react';
import { ASSETS } from '../lib/assets';
import type { CmsConfig, RestaurantSettings } from '../types';
import { ChefProfileCard, GalleryCard } from './cards/CardSystem';
import type { ActiveRoute } from './Navbar';

interface StoryViewProps {
  settings: RestaurantSettings;
  cms?: CmsConfig;
  onNavigate: (route: ActiveRoute) => void;
}

const PILLARS = [
  {
    index: '01',
    title: 'Patience Over Glaze',
    body: 'We cure duck breasts for forty-eight hours and double-boil broths in unglazed clay overnight so flavors arrive clean, layered, and restorative rather than heavy.',
  },
  {
    index: '02',
    title: 'Water & Leaf',
    body: 'Every table opens with single-mountain Wuyi oolong or pre-Qingming Dragon Well steeped at precise temperatures—an unbroken dialogue between tea house and wok.',
  },
  {
    index: '03',
    title: 'Seasonal Architecture',
    body: 'Our dining room shifts naturally with daylight: limewash plaster softens harsh noon sun, fluted oak absorbs conversation, and bamboo shadows mark each seating.',
  },
];

export const StoryView: React.FC<StoryViewProps> = ({ settings, cms, onNavigate }) => {
  const storyPage = cms?.pages.find((p) => p.slug === 'story');
  const chef = cms?.chefProfile || {
    name: 'Chef Lin Wei-An',
    title: 'Executive Chef & Founder',
    experience: '19 Years Craft',
    specialization: 'Jiangnan Broth Clarification & Tea Smoking',
    signatureDish: 'Jasmine Tea-Smoked Duck · Golden Crab Roe XLB',
    bio: 'Growing up between a porcelain kiln outside Hangzhou and her grandmother’s morning noodle bench in Suzhou, Chef Lin learned that heat, water quality, and resting time matter far more than ornament.',
    imageUrl: ASSETS.chefPortrait,
  };
  const gallery = (cms?.gallery || [])
    .filter((g) => g.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 sm:px-8 lg:px-12 lg:pt-32">
      <div className="grid grid-cols-1 gap-10 pb-14 lg:grid-cols-12 items-end">
        <div className="lg:col-span-8">
          <span className="inline-flex rounded-full bg-[var(--bg-surface)] px-4 py-1 text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--ink-muted)]">
            {settings.chineseName} · Our Story &amp; Craft
          </span>
          <h1
            className="mt-4 font-display text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.04] font-normal text-[var(--ink-primary)]"
            style={{ textWrap: 'balance' }}
          >
            {storyPage?.heroTitle || 'A quiet conversation between Suzhou tradition and contemporary calm.'}
          </h1>
        </div>
        <div className="lg:col-span-4">
          <p className="text-sm leading-[1.75] text-[var(--ink-secondary)]">
            {storyPage?.heroSubtitle ||
              `Founded in Jackson Square, ${settings.name} translates four generations of Jiangnan home cooking and tea-house hospitality into an intimate architectural sanctuary.`}
          </p>
        </div>
      </div>

      <ChefProfileCard
        name={chef.name}
        title={chef.title}
        experience={chef.experience}
        specialization={chef.specialization}
        signatureDish={chef.signatureDish}
        bio={chef.bio}
        imageUrl={chef.imageUrl || ASSETS.chefPortrait}
        onAction={() => onNavigate('reserve')}
      />

      <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
        {PILLARS.map((p, idx) => (
          <div
            key={p.index}
            className={`border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-7 ${
              idx === 1 ? 'rounded-[38px]' : idx === 0 ? 'rounded-[38px_12px_38px_12px]' : 'rounded-[12px_38px_12px_38px]'
            }`}
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-primary)] font-mono-tabular text-xs font-semibold text-[var(--accent-on-primary)]">
              {p.index}
            </span>
            <h2 className="mt-5 font-display text-2xl font-medium text-[var(--ink-primary)]">{p.title}</h2>
            <p className="mt-2.5 text-sm leading-[1.75] text-[var(--ink-secondary)]">{p.body}</p>
          </div>
        ))}
      </div>

      {gallery.length > 0 && (
        <div className="mt-24">
          <div className="mb-10">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              Atmosphere &amp; Craft Gallery
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
              Light, ceramic, steam, and stone.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 items-center">
            {gallery.map((item, idx) => (
              <GalleryCard key={item.id} src={item.src} caption={item.caption} index={idx} shape={item.shape} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
