import React, { useState } from 'react';
import {
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  CmsConfig,
  CmsPage,
  CmsSection,
  CmsSectionType,
  CmsVersionSnapshot,
  DesignSystemConfig,
} from '../../../types';
import { apiRequest } from '../../../lib/api';

interface CmsBuilderViewProps {
  tab: string;
  token: string;
  cmsDraft: CmsConfig;
  designDraft: DesignSystemConfig;
  versions: CmsVersionSnapshot[];
  cmsVersion: string;
  onChangeCmsDraft: (next: CmsConfig) => void;
  onSaveCmsDraft: (note?: string) => Promise<void>;
  onPublishCms: (note?: string) => Promise<void>;
  onRestoreVersion: (id: string) => Promise<void>;
  onPreviewDraft: (cms: CmsConfig, design: DesignSystemConfig) => void;
  onNotify: (msg: string) => void;
}

const SECTION_TYPES: { type: CmsSectionType; label: string }[] = [
  { type: 'hero', label: 'Hero Showcase' },
  { type: 'promotional_banner', label: 'Promotional Banner' },
  { type: 'categories', label: 'Food Categories' },
  { type: 'signature_collection', label: 'Signature Collection' },
  { type: 'featured_dishes', label: 'Featured Dishes' },
  { type: 'chef_intro', label: 'Chef Introduction' },
  { type: 'story', label: 'Restaurant Story' },
  { type: 'testimonials', label: 'Testimonials' },
  { type: 'gallery', label: 'Gallery' },
  { type: 'reservations', label: 'Reservations' },
  { type: 'newsletter', label: 'Newsletter' },
  { type: 'contact', label: 'Contact Information' },
];

export const CmsBuilderView: React.FC<CmsBuilderViewProps> = ({
  tab,
  token,
  cmsDraft,
  designDraft,
  versions,
  cmsVersion,
  onChangeCmsDraft,
  onSaveCmsDraft,
  onPublishCms,
  onRestoreVersion,
  onPreviewDraft,
  onNotify,
}) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [selectedPageId, setSelectedPageId] = useState<string>(cmsDraft.pages[0]?.id || '');
  const [publishNote, setPublishNote] = useState('');
  const [newSectionType, setNewSectionType] = useState<CmsSectionType>('promotional_banner');

  const cardCls =
    'rounded-[22px] border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#14191c]';

  const handleUploadAsset = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest<{ url: string }>('/api/admin/upload', {
          method: 'POST',
          token,
          body: JSON.stringify({ dataUrl: reader.result }),
        });
        const nextAsset = {
          id: `med-${Date.now()}`,
          name: file.name,
          url: res.url,
          mime: file.type,
          uploadedAt: new Date().toISOString(),
        };
        onChangeCmsDraft({
          ...cmsDraft,
          mediaLibrary: [nextAsset, ...cmsDraft.mediaLibrary],
        });
        onNotify('Uploaded to Media Library (save draft to persist)');
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  // Top reusable CMS action bar (Save Draft / Preview / Publish)
  const ActionBar = ({ title, subtitle }: { title: string; subtitle: string }) => (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">{title}</h2>
          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            Live {cmsVersion}
          </span>
        </div>
        <p className="text-xs text-neutral-500">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSaveCmsDraft()}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:bg-[#14191c] cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" /> Save Draft
        </button>
        <button
          type="button"
          onClick={() => onPreviewDraft(cmsDraft, designDraft)}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" /> Preview Draft
        </button>
        <button
          type="button"
          onClick={() => onPublishCms(publishNote || `Published ${title}`)}
          className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-teal-600 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" /> Publish Live
        </button>
      </div>
    </div>
  );

  // 1. HOMEPAGE BUILDER (Drag-and-drop reorder, CRUD, visibility, schedule)
  if (tab === 'cms_homepage') {
    const sections = [...cmsDraft.homepageSections].sort((a, b) => a.order - b.order);

    const updateSection = (id: string, patch: Partial<CmsSection>) => {
      onChangeCmsDraft({
        ...cmsDraft,
        homepageSections: sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      });
    };

    const reorder = (from: number, to: number) => {
      if (from === to) return;
      const copy = [...sections];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      onChangeCmsDraft({
        ...cmsDraft,
        homepageSections: copy.map((s, i) => ({ ...s, order: i + 1 })),
      });
    };

    const addSection = () => {
      const def = SECTION_TYPES.find((t) => t.type === newSectionType)!;
      const sec: CmsSection = {
        id: `sec-${Date.now()}`,
        type: newSectionType,
        label: def.label,
        eyebrow: 'New Section',
        title: `Editable ${def.label}`,
        subtitle: 'Edit headline, layout, background, and call to action.',
        ctaLabel: 'Explore Menu',
        ctaTarget: 'menu',
        bgStyle: 'surface',
        layout: 'centered',
        visible: true,
        order: sections.length + 1,
      };
      onChangeCmsDraft({ ...cmsDraft, homepageSections: [...sections, sec] });
    };

    const duplicateSection = (sec: CmsSection) => {
      const dup = { ...sec, id: `sec-${Date.now()}`, label: `${sec.label} (Copy)`, order: sections.length + 1 };
      onChangeCmsDraft({ ...cmsDraft, homepageSections: [...sections, dup] });
    };

    const deleteSection = (id: string) => {
      onChangeCmsDraft({
        ...cmsDraft,
        homepageSections: sections.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i + 1 })),
      });
    };

    return (
      <div className="space-y-6">
        <ActionBar
          title="Homepage Builder"
          subtitle="Drag and drop sections to reorder, edit copy/backgrounds, preview safely, and publish live."
        />

        <div className={`${cardCls} flex flex-wrap items-center gap-3`}>
          <select
            value={newSectionType}
            onChange={(e) => setNewSectionType(e.target.value as CmsSectionType)}
            className="rounded-full border border-neutral-200 bg-transparent px-4 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
          >
            {SECTION_TYPES.map((t) => (
              <option key={t.type} value={t.type}>{t.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={addSection}
            className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Section
          </button>
          <input
            placeholder="Release note (optional)..."
            value={publishNote}
            onChange={(e) => setPublishNote(e.target.value)}
            className="flex-1 min-w-[180px] rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
        </div>

        <div className="space-y-3">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) reorder(dragIdx, idx);
                setDragIdx(null);
              }}
              className={`${cardCls} transition-all ${dragIdx === idx ? 'opacity-50 ring-2 ring-teal-500' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="cursor-grab text-neutral-400 hover:text-neutral-700">
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-neutral-100 font-mono-tabular text-[11px] font-semibold dark:bg-neutral-800">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{sec.label}</p>
                    <p className="text-[11px] text-neutral-500 capitalize">Type: {sec.type.replace(/_/g, ' ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateSection(sec.id, { visible: !sec.visible })}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer ${
                      sec.visible ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                    }`}
                  >
                    {sec.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {sec.visible ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateSection(sec)}
                    className="rounded-full border border-neutral-200 p-1.5 hover:bg-neutral-100 dark:border-neutral-700 cursor-pointer"
                    title="Duplicate"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSection(sec.id)}
                    className="rounded-full border border-rose-200 p-1.5 text-rose-500 hover:bg-rose-50 dark:border-rose-900 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  value={sec.title}
                  onChange={(e) => updateSection(sec.id, { title: e.target.value })}
                  placeholder="Heading"
                  className="lg:col-span-2 rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
                <select
                  value={sec.bgStyle}
                  onChange={(e) => updateSection(sec.id, { bgStyle: e.target.value as CmsSection['bgStyle'] })}
                  className="rounded-full border border-neutral-200 bg-transparent px-3 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
                >
                  <option value="canvas">Canvas BG</option>
                  <option value="surface">Surface BG</option>
                  <option value="elevated">Elevated BG</option>
                  <option value="accent_tint">Accent Tint</option>
                </select>
                <select
                  value={sec.layout}
                  onChange={(e) => updateSection(sec.id, { layout: e.target.value as CmsSection['layout'] })}
                  className="rounded-full border border-neutral-200 bg-transparent px-3 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
                >
                  <option value="grid">Grid</option>
                  <option value="split">Split</option>
                  <option value="centered">Centered</option>
                  <option value="radial">Radial Circular</option>
                </select>
              </div>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  value={sec.subtitle}
                  onChange={(e) => updateSection(sec.id, { subtitle: e.target.value })}
                  placeholder="Subtitle"
                  className="sm:col-span-2 rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
                <input
                  value={sec.ctaLabel || ''}
                  onChange={(e) => updateSection(sec.id, { ctaLabel: e.target.value })}
                  placeholder="CTA Label"
                  className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. INDIVIDUAL PAGE BUILDER + CUSTOM PAGES
  if (tab === 'cms_pages') {
    const activePage = cmsDraft.pages.find((p) => p.id === selectedPageId) || cmsDraft.pages[0];
    const updatePage = (patch: Partial<CmsPage>) => {
      onChangeCmsDraft({
        ...cmsDraft,
        pages: cmsDraft.pages.map((p) => (p.id === activePage.id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p)),
      });
    };
    const createCustomPage = () => {
      const slug = `custom-${Date.now().toString().slice(-4)}`;
      const pg: CmsPage = {
        id: `pg-${Date.now()}`,
        slug,
        title: 'New Custom Page',
        navLabel: 'Custom Page',
        metaTitle: 'Custom Page — Sù Yán',
        metaDescription: 'Managed dynamically via Sù Yán CMS.',
        published: true,
        isCustom: true,
        showInNav: false,
        heroTitle: 'A seasonal invitation.',
        heroSubtitle: 'Edit this page headline, body text, and SEO settings directly from the CMS.',
        bodyText: 'Write your full story, tasting notes, event policy, or seasonal guide here.',
        layout: 'editorial',
        updatedAt: new Date().toISOString(),
        updatedBy: 'Admin',
      };
      onChangeCmsDraft({ ...cmsDraft, pages: [...cmsDraft.pages, pg] });
      setSelectedPageId(pg.id);
    };

    return (
      <div className="space-y-6">
        <ActionBar
          title="Page Builder & Custom Pages"
          subtitle="Edit all standard pages or create new custom pages live without modifying code."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className={`${cardCls} lg:col-span-4 space-y-2`}>
            <button
              type="button"
              onClick={createCustomPage}
              className="mb-3 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-teal-600 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Create Custom Page
            </button>
            {cmsDraft.pages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPageId(p.id)}
                className={`flex w-full items-center justify-between rounded-full px-4 py-2.5 text-left text-xs cursor-pointer ${
                  p.id === activePage?.id
                    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                    : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <span className="font-medium truncate">{p.title}</span>
                <span className="text-[10px] opacity-70">{p.published ? 'Live' : 'Draft'}</span>
              </button>
            ))}
          </div>

          {activePage && (
            <div className={`${cardCls} lg:col-span-8 space-y-4`}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-neutral-500">Page Title</label>
                  <input
                    value={activePage.title}
                    onChange={(e) => updatePage({ title: e.target.value })}
                    className="mt-1 w-full rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500">URL Slug</label>
                  <input
                    value={activePage.slug}
                    onChange={(e) => updatePage({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                    className="mt-1 w-full rounded-full border border-neutral-200 px-3.5 py-2 text-xs font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-neutral-500">Hero Headline</label>
                <input
                  value={activePage.heroTitle}
                  onChange={(e) => updatePage({ heroTitle: e.target.value })}
                  className="mt-1 w-full rounded-full border border-neutral-200 px-3.5 py-2 text-sm dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500">Hero Subtitle</label>
                <textarea
                  rows={2}
                  value={activePage.heroSubtitle}
                  onChange={(e) => updatePage({ heroSubtitle: e.target.value })}
                  className="mt-1 w-full rounded-[16px] border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500">Page Content</label>
                <textarea
                  rows={5}
                  value={activePage.bodyText}
                  onChange={(e) => updatePage({ bodyText: e.target.value })}
                  className="mt-1 w-full rounded-[16px] border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  placeholder="SEO Meta Title"
                  value={activePage.metaTitle}
                  onChange={(e) => updatePage({ metaTitle: e.target.value })}
                  className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
                <input
                  placeholder="SEO Meta Description"
                  value={activePage.metaDescription}
                  onChange={(e) => updatePage({ metaDescription: e.target.value })}
                  className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <div className="flex flex-wrap items-center gap-5 text-xs">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={activePage.published}
                    onChange={(e) => updatePage({ published: e.target.checked })}
                  />
                  Published &amp; visible
                </label>
                <select
                  value={activePage.layout}
                  onChange={(e) => updatePage({ layout: e.target.value as CmsPage['layout'] })}
                  className="rounded-full border border-neutral-200 bg-transparent px-3 py-1.5 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
                >
                  <option value="editorial">Editorial Layout</option>
                  <option value="centered">Centered Layout</option>
                  <option value="split">Split Circular Layout</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. HEADER & NAVIGATION
  if (tab === 'cms_header') {
    const h = cmsDraft.header;
    return (
      <div className="space-y-6">
        <ActionBar title="Header & Navigation Manager" subtitle="Control brand text, CTA, sticky behavior, and nav items." />
        <div className={`${cardCls} space-y-4`}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              value={h.logoText}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, header: { ...h, logoText: e.target.value } })}
              placeholder="Logo Text"
              className="rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
            <input
              value={h.chineseName}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, header: { ...h, chineseName: e.target.value } })}
              placeholder="Chinese Name"
              className="rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
            <input
              value={h.ctaLabel}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, header: { ...h, ctaLabel: e.target.value } })}
              placeholder="Primary CTA Label"
              className="rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            {(
              [
                ['sticky', 'Sticky Header'],
                ['showSearch', 'Search (⌘K)'],
                ['showAtmosphereSelector', 'Theme Selector'],
                ['showAccount', 'Account Menu'],
                ['showCart', 'Cart Bag'],
                ['showMegaMenu', 'Menu Mega Dropdown'],
              ] as const
            ).map(([k, lbl]) => (
              <label key={k} className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={h[k]}
                  onChange={(e) => onChangeCmsDraft({ ...cmsDraft, header: { ...h, [k]: e.target.checked } })}
                />
                {lbl}
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 4. FOOTER MANAGER
  if (tab === 'cms_footer') {
    const f = cmsDraft.footer;
    return (
      <div className="space-y-6">
        <ActionBar title="Footer Manager" subtitle="Manage description, copyright, newsletter signup, and payment badges." />
        <div className={`${cardCls} space-y-4 max-w-3xl`}>
          <textarea
            rows={2}
            value={f.description}
            onChange={(e) => onChangeCmsDraft({ ...cmsDraft, footer: { ...f, description: e.target.value } })}
            className="w-full rounded-[16px] border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            value={f.copyright}
            onChange={(e) => onChangeCmsDraft({ ...cmsDraft, footer: { ...f, copyright: e.target.value } })}
            className="w-full rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <div className="flex gap-6 text-xs">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={f.showNewsletter}
                onChange={(e) => onChangeCmsDraft({ ...cmsDraft, footer: { ...f, showNewsletter: e.target.checked } })}
              />
              Show Newsletter Form
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={f.showPaymentIcons}
                onChange={(e) => onChangeCmsDraft({ ...cmsDraft, footer: { ...f, showPaymentIcons: e.target.checked } })}
              />
              Show Payment Badges
            </label>
          </div>
        </div>
      </div>
    );
  }

  // 5. GALLERY MANAGER (strictly circle / rounded / leaf — zero arch shapes!)
  if (tab === 'cms_gallery') {
    return (
      <div className="space-y-6">
        <ActionBar title="Gallery Manager" subtitle="Configure photography frames using full circles, organic leaves, or soft rounded cards." />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {cmsDraft.gallery.map((item) => (
            <div key={item.id} className={`${cardCls} flex gap-4 items-start`}>
              <img
                src={item.src}
                alt={item.caption}
                className={`h-20 w-20 shrink-0 object-cover ${
                  item.shape === 'circle' ? 'rounded-full' : item.shape === 'leaf' ? 'rounded-[24px_8px_24px_8px]' : 'rounded-[16px]'
                }`}
              />
              <div className="flex-1 space-y-2">
                <input
                  value={item.caption}
                  onChange={(e) =>
                    onChangeCmsDraft({
                      ...cmsDraft,
                      gallery: cmsDraft.gallery.map((g) => (g.id === item.id ? { ...g, caption: e.target.value } : g)),
                    })
                  }
                  className="w-full rounded-full border border-neutral-200 px-3 py-1.5 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={item.shape}
                    onChange={(e) =>
                      onChangeCmsDraft({
                        ...cmsDraft,
                        gallery: cmsDraft.gallery.map((g) =>
                          g.id === item.id ? { ...g, shape: e.target.value as 'circle' | 'rounded' | 'leaf' } : g
                        ),
                      })
                    }
                    className="rounded-full border border-neutral-200 bg-transparent px-3 py-1 text-[11px] dark:border-neutral-700 dark:bg-[#14191c]"
                  >
                    <option value="circle">Full Circle</option>
                    <option value="leaf">Organic Leaf</option>
                    <option value="rounded">Soft Rounded</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeCmsDraft({
                        ...cmsDraft,
                        gallery: cmsDraft.gallery.map((g) => (g.id === item.id ? { ...g, visible: !g.visible } : g)),
                      })
                    }
                    className="text-xs text-teal-600 cursor-pointer"
                  >
                    {item.visible ? 'Visible' : 'Hidden'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 6. TESTIMONIALS MANAGER
  if (tab === 'cms_testimonials') {
    const addTestimonial = () => {
      onChangeCmsDraft({
        ...cmsDraft,
        testimonials: [
          ...cmsDraft.testimonials,
          {
            id: `tst-${Date.now()}`,
            quote: 'An extraordinary evening of calm service and delicate dim sum.',
            author: 'New Guest',
            role: 'Courtyard Diner',
            orderedDish: 'Jasmine Tea-Smoked Duck',
            date: 'Dec 2026',
            rating: 5,
            visible: true,
          },
        ],
      });
    };
    return (
      <div className="space-y-6">
        <ActionBar title="Testimonials Manager" subtitle="Curate verified guest voices displayed across the live homepage." />
        <button
          type="button"
          onClick={addTestimonial}
          className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Add Testimonial
        </button>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {cmsDraft.testimonials.map((t) => (
            <div key={t.id} className={`${cardCls} space-y-2.5`}>
              <textarea
                rows={3}
                value={t.quote}
                onChange={(e) =>
                  onChangeCmsDraft({
                    ...cmsDraft,
                    testimonials: cmsDraft.testimonials.map((x) => (x.id === t.id ? { ...x, quote: e.target.value } : x)),
                  })
                }
                className="w-full rounded-[14px] border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={t.author}
                  onChange={(e) =>
                    onChangeCmsDraft({
                      ...cmsDraft,
                      testimonials: cmsDraft.testimonials.map((x) => (x.id === t.id ? { ...x, author: e.target.value } : x)),
                    })
                  }
                  className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
                <input
                  value={t.orderedDish}
                  onChange={(e) =>
                    onChangeCmsDraft({
                      ...cmsDraft,
                      testimonials: cmsDraft.testimonials.map((x) => (x.id === t.id ? { ...x, orderedDish: e.target.value } : x)),
                    })
                  }
                  className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={t.visible}
                    onChange={(e) =>
                      onChangeCmsDraft({
                        ...cmsDraft,
                        testimonials: cmsDraft.testimonials.map((x) => (x.id === t.id ? { ...x, visible: e.target.checked } : x)),
                      })
                    }
                  />
                  Show on homepage
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChangeCmsDraft({
                      ...cmsDraft,
                      testimonials: cmsDraft.testimonials.filter((x) => x.id !== t.id),
                    })
                  }
                  className="text-rose-500 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 7. POPUP MANAGER
  if (tab === 'cms_popup') {
    const p = cmsDraft.popup;
    return (
      <div className="space-y-6">
        <ActionBar title="Popup Manager" subtitle="Control promotional welcome overlay modal on the live storefront." />
        <div className={`${cardCls} max-w-2xl space-y-4`}>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={p.enabled}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, popup: { ...p, enabled: e.target.checked } })}
            />
            Enable promotional popup on homepage
          </label>
          <input
            value={p.title}
            onChange={(e) => onChangeCmsDraft({ ...cmsDraft, popup: { ...p, title: e.target.value } })}
            placeholder="Popup Title"
            className="w-full rounded-full border border-neutral-200 px-4 py-2 text-sm dark:border-neutral-700 dark:bg-transparent"
          />
          <textarea
            rows={2}
            value={p.subtitle}
            onChange={(e) => onChangeCmsDraft({ ...cmsDraft, popup: { ...p, subtitle: e.target.value } })}
            className="w-full rounded-[16px] border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              value={p.couponCode || ''}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, popup: { ...p, couponCode: e.target.value.toUpperCase() } })}
              placeholder="Code"
              className="rounded-full border border-neutral-200 px-3 py-2 text-xs font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
            />
            <input
              value={p.ctaLabel}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, popup: { ...p, ctaLabel: e.target.value } })}
              placeholder="Button Label"
              className="rounded-full border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
            <input
              type="number"
              min={2}
              max={60}
              value={p.delaySeconds}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, popup: { ...p, delaySeconds: Number(e.target.value) } })}
              className="rounded-full border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
        </div>
      </div>
    );
  }

  // 8. SEO MANAGER
  if (tab === 'cms_seo') {
    return (
      <div className="space-y-6">
        <ActionBar title="SEO Manager" subtitle="Updates live document title and meta description for search & social sharing." />
        <div className={`${cardCls} max-w-2xl space-y-4`}>
          <div>
            <label className="text-xs text-neutral-500">Default Site Title</label>
            <input
              value={cmsDraft.seoDefaultTitle}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, seoDefaultTitle: e.target.value })}
              className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-sm dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-500">Default Meta Description</label>
            <textarea
              rows={3}
              value={cmsDraft.seoDefaultDescription}
              onChange={(e) => onChangeCmsDraft({ ...cmsDraft, seoDefaultDescription: e.target.value })}
              className="mt-1 w-full rounded-[16px] border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
        </div>
      </div>
    );
  }

  // 9. MEDIA LIBRARY
  if (tab === 'cms_media') {
    return (
      <div className="space-y-6">
        <ActionBar title="Media Library" subtitle="Upload and reuse high-resolution photography across pages and dishes." />
        <label className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer">
          <Upload className="h-3.5 w-3.5" />
          Upload New Image
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUploadAsset(e.target.files[0])}
          />
        </label>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {cmsDraft.mediaLibrary.map((m) => (
            <div key={m.id} className={`${cardCls} p-3 space-y-2`}>
              <img src={m.url} alt={m.name} className="aspect-square w-full rounded-full object-cover" />
              <p className="text-xs font-medium truncate text-center">{m.name}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 10. VERSIONS & DRAFTS HISTORY
  return (
    <div className="space-y-6">
      <ActionBar title="Versions & Draft History" subtitle="Restore any previous CMS or Design snapshot safely into draft." />
      <div className={cardCls}>
        {versions.length === 0 ? (
          <p className="text-xs text-neutral-500 py-6 text-center">
            No published snapshots yet. Click “Publish Live” on any CMS or Design tab to create your first version history entry.
          </p>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {versions.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                <div>
                  <p className="font-semibold">{v.label} — {v.note}</p>
                  <p className="text-[11px] text-neutral-500">
                    By {v.createdBy} · {new Date(v.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRestoreVersion(v.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3.5 py-1.5 text-[11px] font-medium hover:bg-neutral-100 dark:border-neutral-700 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Restore to Draft
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
