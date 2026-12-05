'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronDown,
  Globe,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { useLanguage } from '@/context/language-context';

interface LanguageSwitcherProps {
  variant?: 'default' | 'neutral';
  align?: 'left' | 'right';
  upward?: boolean;
  fullWidth?: boolean;
  compact?: boolean;
}

interface FloatingPos {
  top: number;
  left: number;
  width: number;
  maxListHeight: number;
  isMobileModal: boolean;
}

export function LanguageSwitcher({
  variant = 'default',
  align = 'right',
  upward = false,
  fullWidth = false,
  compact = false,
}: LanguageSwitcherProps) {
  const {
    language,
    languageMeta,
    dir,
    isAdminRoute,
    isTranslating,
    coreLanguages,
    allLanguages,
    setLanguage,
    t,
  } = useLanguage();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [floatingPos, setFloatingPos] = useState<FloatingPos>({
    top: 80,
    left: 16,
    width: 340,
    maxListHeight: 240,
    isMobileModal: false,
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const computePosition = useCallback((): FloatingPos => {
    if (typeof window === 'undefined') {
      return {
        top: 80,
        left: 16,
        width: 340,
        maxListHeight: 240,
        isMobileModal: false,
      };
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // On mobile phones (< 640px), use a centered high-contrast modal dialog
    if (vw < 640) {
      return {
        top: 0,
        left: 0,
        width: Math.min(380, vw - 24),
        maxListHeight: Math.max(180, Math.min(300, vh - 290)),
        isMobileModal: true,
      };
    }

    const panelWidth = Math.min(350, vw - 24);
    const estimatedPanelHeight = Math.min(440, vh - 24);
    const rect = triggerRef.current?.getBoundingClientRect();

    if (!rect) {
      return {
        top: Math.max(12, Math.round((vh - estimatedPanelHeight) / 2)),
        left: Math.max(12, Math.round((vw - panelWidth) / 2)),
        width: panelWidth,
        maxListHeight: 240,
        isMobileModal: false,
      };
    }

    let left = align === 'left' ? rect.left : rect.right - panelWidth;
    left = Math.max(12, Math.min(left, vw - panelWidth - 12));

    const spaceBelow = vh - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const preferUpward =
      upward ? spaceAbove >= 260 || spaceAbove > spaceBelow : spaceBelow < 280 && spaceAbove > spaceBelow;

    let top: number;
    let availableVertical: number;

    if (preferUpward) {
      availableVertical = Math.min(estimatedPanelHeight, spaceAbove);
      top = Math.max(12, rect.top - availableVertical - 8);
    } else {
      top = Math.min(rect.bottom + 8, vh - 240);
      availableVertical = Math.min(estimatedPanelHeight, vh - top - 12);
    }

    const maxListHeight = Math.max(150, availableVertical - 195);

    return {
      top,
      left,
      width: panelWidth,
      maxListHeight,
      isMobileModal: false,
    };
  }, [align, upward]);

  const handleToggle = () => {
    if (!open) {
      setFloatingPos(computePosition());
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    function handleReposition() {
      setFloatingPos(computePosition());
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, computePosition]);

  useEffect(() => {
    if (open && typeof window !== 'undefined' && window.innerWidth >= 640) {
      const id = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allLanguages;
    return allLanguages.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.nativeName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [allLanguages, query]);

  if (isAdminRoute) {
    return null;
  }

  const isNeutral = variant === 'neutral';

  const triggerClasses = isNeutral
    ? 'border-white/15 bg-slate-900/90 text-slate-100 hover:border-emerald-400/50 hover:bg-slate-800'
    : 'border-white/15 bg-[#120d26]/90 text-white hover:border-[#8b5cf6]/50 hover:bg-[#1a1336]';

  const panelSurfaceClasses = isNeutral
    ? 'border-emerald-400/35 bg-[#0B1220] text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.95)] ring-1 ring-white/10'
    : 'border-[#8B5CF6]/55 bg-[#0B081D] text-white shadow-[0_24px_70px_rgba(0,0,0,0.95)] ring-1 ring-white/10';

  const activePillClasses = isNeutral
    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
    : 'border-[#A78BFA] bg-[#7C3AED]/35 text-white';

  const inactivePillClasses = isNeutral
    ? 'border-white/15 bg-slate-900 text-slate-200 hover:border-white/35 hover:text-white'
    : 'border-white/15 bg-[#171232] text-[#D8D0F5] hover:border-[#8B5CF6]/50 hover:text-white';

  const panelBody = (
    <div
      ref={panelRef}
      dir={dir}
      role="dialog"
      aria-label={t('Select language')}
      style={
        floatingPos.isMobileModal
          ? { width: floatingPos.width }
          : {
              position: 'fixed',
              top: floatingPos.top,
              left: floatingPos.left,
              width: floatingPos.width,
            }
      }
      className={`z-[9999] rounded-2xl border p-3.5 sm:p-4 ${panelSurfaceClasses} ${
        floatingPos.isMobileModal ? 'max-h-[82dvh] flex flex-col' : ''
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Globe
            size={15}
            className={`shrink-0 ${
              isNeutral ? 'text-emerald-400' : 'text-[#A78BFA]'
            }`}
          />
          <span className="text-xs font-bold uppercase tracking-wider text-white truncate">
            {t('Select language')}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isTranslating && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C4B5FD]">
              <Loader2 size={12} className="animate-spin" />
              {t('Translating...')}
            </span>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t('Close')}
            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Core quick-select languages */}
      <div className="mb-3">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#B6AFD8]">
          {t('Popular languages')}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {coreLanguages.map((langItem) => {
            const isActive = language === langItem.code;
            return (
              <button
                key={langItem.code}
                type="button"
                onClick={() => {
                  setLanguage(langItem.code);
                  setOpen(false);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isActive ? activePillClasses : inactivePillClasses
                }`}
              >
                {langItem.nativeName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search input for all world languages */}
      <div className="relative mb-2.5">
        <Search
          size={14}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B6AFD8]"
        />
        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Search any world language...')}
          className="w-full rounded-xl border border-white/20 bg-[#060412] py-2 pl-9 pr-8 text-xs sm:text-sm text-white placeholder:text-[#9891B8] focus:border-[#8B5CF6] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t('Close')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white cursor-pointer"
          >
            <X size={13} />
          </button>
        )}
      </div>

      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#B6AFD8]">
        {t('All world languages')} ({filteredLanguages.length})
      </p>

      <div
        style={{ maxHeight: floatingPos.maxListHeight }}
        className="space-y-1 overflow-y-auto pr-1"
      >
        {filteredLanguages.length === 0 ? (
          <div className="py-5 text-center text-xs text-[#B6AFD8]">
            {t('No language found')}
          </div>
        ) : (
          filteredLanguages.map((langItem) => {
            const isActive = language === langItem.code;
            return (
              <button
                key={langItem.code}
                type="button"
                onClick={() => {
                  setLanguage(langItem.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs sm:text-[13px] transition cursor-pointer ${
                  isActive
                    ? isNeutral
                      ? 'bg-emerald-500/25 text-emerald-100 border border-emerald-400/40'
                      : 'bg-[#7C3AED]/35 text-white border border-[#A78BFA]/45'
                    : 'hover:bg-white/10 text-white/90 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-11 shrink-0 rounded-md bg-white/12 px-1.5 py-0.5 text-center text-[10px] font-bold uppercase text-white">
                    {langItem.code}
                  </span>
                  <span className="truncate font-semibold">
                    {langItem.nativeName}
                  </span>
                  {langItem.nativeName !== langItem.name && (
                    <span className="truncate text-[11px] text-[#B6AFD8]">
                      ({langItem.name})
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {langItem.dir === 'rtl' && (
                    <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                      RTL
                    </span>
                  )}
                  {isActive && (
                    <Check
                      size={15}
                      className={
                        isNeutral ? 'text-emerald-300' : 'text-[#C4B5FD]'
                      }
                    />
                  )}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className={`relative ${fullWidth ? 'w-full' : 'inline-block'}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-label={t('Select language')}
        aria-expanded={open}
        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${triggerClasses} ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          {isTranslating ? (
            <Loader2
              size={14}
              className={`shrink-0 animate-spin ${
                isNeutral ? 'text-emerald-400' : 'text-[#a78bfa]'
              }`}
            />
          ) : (
            <Globe
              size={14}
              className={`shrink-0 ${
                isNeutral ? 'text-emerald-400' : 'text-[#a78bfa]'
              }`}
            />
          )}
          <span className="uppercase tracking-wide font-bold">
            {languageMeta.code}
          </span>
          {!compact && (
            <span className="truncate text-[11px] font-medium opacity-85">
              · {languageMeta.nativeName}
            </span>
          )}
        </span>
        <ChevronDown
          size={14}
          className={`shrink-0 opacity-75 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          floatingPos.isMobileModal ? (
            <div className="fixed inset-0 z-[9998] flex items-center justify-center p-3 bg-black/75 backdrop-blur-sm">
              <div
                aria-hidden="true"
                onClick={() => setOpen(false)}
                className="fixed inset-0"
              />
              <div className="relative z-10 flex items-center justify-center w-full">
                {panelBody}
              </div>
            </div>
          ) : (
            panelBody
          ),
          document.body
        )}
    </div>
  );
}
