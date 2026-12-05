'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';
import type { Product } from '@/lib/data';
import {
  ALL_WORLD_LANGUAGES,
  CORE_LANGUAGES,
  STATIC_DICT_LANGUAGES,
  getWorldLanguage,
  type WorldLanguage,
} from '@/lib/world-languages';
import {
  FAQ_I18N,
  INTERNAL_TO_EN,
  PRODUCT_CATALOG_I18N,
  TRANSLATIONS,
  interpolate,
  translateProductStatic,
  type CoreLangCode,
  type LocalizedFaqItem,
} from '@/lib/translations';

const LANG_STORAGE_KEY = 'nexora_lang_v1';
const CACHE_STORAGE_PREFIX = 'nexora_i18n_cache_';
const CACHE_VERSION = '_v3';

type TranslationCache = Record<string, Record<string, string>>;
type SourceLangMode = 'en' | 'auto';

interface LanguageContextType {
  language: string;
  effectiveLanguage: string;
  languageMeta: WorldLanguage;
  dir: 'ltr' | 'rtl';
  isAdminRoute: boolean;
  isTranslating: boolean;
  coreLanguages: WorldLanguage[];
  allLanguages: WorldLanguage[];
  setLanguage: (code: string) => void;
  t: (text: string, vars?: Record<string, string | number>) => string;
  tDynamic: (text: string) => string;
  tStatus: (status: string) => string;
  localizeProduct: (product: Product) => Product;
  getLocalizedFaq: () => LocalizedFaqItem[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function readCacheForLang(lang: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(
      `${CACHE_STORAGE_PREFIX}${lang}${CACHE_VERSION}`
    );
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function writeCacheForLang(lang: string, map: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${CACHE_STORAGE_PREFIX}${lang}${CACHE_VERSION}`,
      JSON.stringify(map)
    );
  } catch {
    // ignore quota errors
  }
}

function normalizePlaceholders(translated: string): string {
  return translated.replace(/\{\s*([a-zA-Z0-9_]+)\s*\}/g, '{$1}');
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith('/admin'));

  // Mother language is strictly English ('en') on initial load
  const [language, setLanguageState] = useState<string>('en');
  const [dynamicCache, setDynamicCache] = useState<TranslationCache>({});
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  const pendingQueueRef = useRef<Map<string, Set<string>>>(new Map());
  const requestedKeysRef = useRef<Set<string>>(new Set());
  const retryCountRef = useRef<Map<string, number>>(new Map());
  const flushTimerRef = useRef<number | null>(null);
  const cooldownUntilRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
        const valid =
          saved && ALL_WORLD_LANGUAGES.some((l) => l.code === saved)
            ? saved
            : 'en';
        if (valid !== 'en') {
          setLanguageState(valid);
        }
        const initialCache: TranslationCache = {
          en: readCacheForLang('en'),
        };
        if (valid !== 'en') {
          initialCache[valid] = readCacheForLang(valid);
        }
        setDynamicCache((prev) => ({ ...initialCache, ...prev }));
      } catch {
        // ignore
      }
    }, 0);

    return () => {
      mountedRef.current = false;
      window.clearTimeout(timer);
      if (flushTimerRef.current !== null) {
        window.clearTimeout(flushTimerRef.current);
      }
    };
  }, []);

  const effectiveLanguage = isAdminRoute ? 'fr' : language;
  const languageMeta = useMemo(
    () => getWorldLanguage(effectiveLanguage),
    [effectiveLanguage]
  );
  const dir: 'ltr' | 'rtl' = isAdminRoute ? 'ltr' : languageMeta.dir;

  // Keep <html lang="..." dir="..."> synchronized (Admin strictly French & LTR)
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = effectiveLanguage;
      document.documentElement.dir = dir;
    }
  }, [effectiveLanguage, dir]);

  const flushQueue = useCallback(async () => {
    flushTimerRef.current = null;
    const entries = Array.from(pendingQueueRef.current.entries());
    pendingQueueRef.current.clear();

    if (entries.length === 0) return;

    if (mountedRef.current) {
      setIsTranslating(true);
    }

    try {
      for (const [queueKey, textSet] of entries) {
        const sepIdx = queueKey.indexOf('::');
        const targetLang = sepIdx >= 0 ? queueKey.slice(0, sepIdx) : queueKey;
        const sourceLang: SourceLangMode =
          sepIdx >= 0 && queueKey.slice(sepIdx + 2) === 'en' ? 'en' : 'auto';

        const texts = Array.from(textSet).filter((s) => s.trim().length > 0);
        if (texts.length === 0) continue;

        for (let i = 0; i < texts.length; i += 35) {
          const batch = texts.slice(i, i + 35);
          try {
            const res = await fetch('/api/translate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ targetLang, sourceLang, texts: batch }),
            });

            if (res.status === 429 || res.status === 503) {
              cooldownUntilRef.current = Date.now() + 15000;
            }

            if (!res.ok) {
              // Allow bounded retries instead of locking untranslated keys
              batch.forEach((src) => {
                const dedupeKey = `${targetLang}::${src}`;
                const tries = retryCountRef.current.get(dedupeKey) ?? 0;
                if (tries < 2) {
                  retryCountRef.current.set(dedupeKey, tries + 1);
                  requestedKeysRef.current.delete(dedupeKey);
                }
              });
              continue;
            }

            const data = (await res.json()) as {
              translations?: Record<string, string>;
            };
            const received = data.translations ?? {};
            const cleaned: Record<string, string> = {};

            batch.forEach((src) => {
              const rawVal = received[src];
              if (typeof rawVal === 'string' && rawVal.trim().length > 0) {
                cleaned[src] = normalizePlaceholders(rawVal);
              } else {
                // Key failed upstream: allow retry up to 2 times, do NOT poison cache
                const dedupeKey = `${targetLang}::${src}`;
                const tries = retryCountRef.current.get(dedupeKey) ?? 0;
                if (tries < 2) {
                  retryCountRef.current.set(dedupeKey, tries + 1);
                  requestedKeysRef.current.delete(dedupeKey);
                }
              }
            });

            if (mountedRef.current && Object.keys(cleaned).length > 0) {
              setDynamicCache((prev) => {
                const mergedForLang = {
                  ...(prev[targetLang] ?? readCacheForLang(targetLang)),
                  ...cleaned,
                };
                writeCacheForLang(targetLang, mergedForLang);
                return {
                  ...prev,
                  [targetLang]: mergedForLang,
                };
              });
            }
          } catch {
            batch.forEach((src) => {
              const dedupeKey = `${targetLang}::${src}`;
              const tries = retryCountRef.current.get(dedupeKey) ?? 0;
              if (tries < 2) {
                retryCountRef.current.set(dedupeKey, tries + 1);
                requestedKeysRef.current.delete(dedupeKey);
              }
            });
          }
        }
      }
    } finally {
      if (mountedRef.current) {
        setIsTranslating(false);
      }
    }
  }, []);

  const queueTranslation = useCallback(
    (
      sourceText: string,
      targetLang: string,
      sourceLang: SourceLangMode = 'auto'
    ) => {
      if (typeof window === 'undefined') return;
      if (Date.now() < cooldownUntilRef.current) return;
      const trimmed = sourceText.trim();
      if (!trimmed || trimmed.length > 2500) return;
      const dedupeKey = `${targetLang}::${trimmed}`;
      if (requestedKeysRef.current.has(dedupeKey)) return;

      requestedKeysRef.current.add(dedupeKey);
      const queueKey = `${targetLang}::${sourceLang}`;
      let langSet = pendingQueueRef.current.get(queueKey);
      if (!langSet) {
        langSet = new Set<string>();
        pendingQueueRef.current.set(queueKey, langSet);
      }
      langSet.add(trimmed);

      if (flushTimerRef.current === null) {
        flushTimerRef.current = window.setTimeout(() => {
          void flushQueue();
        }, 100);
      }
    },
    [flushQueue]
  );

  const setLanguage = useCallback((code: string) => {
    const valid = ALL_WORLD_LANGUAGES.some((l) => l.code === code) ? code : 'en';
    setLanguageState(valid);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, valid);
      } catch {
        // ignore
      }
      const cached = readCacheForLang(valid);
      if (Object.keys(cached).length > 0) {
        setDynamicCache((prev) => ({
          ...prev,
          [valid]: { ...cached, ...(prev[valid] ?? {}) },
        }));
      }
    }
  }, []);

  const t = useCallback(
    (text: string, vars?: Record<string, string | number>): string => {
      if (!text) return '';
      const canonical = INTERNAL_TO_EN[text] ?? text;

      if (effectiveLanguage === 'en') {
        return interpolate(canonical, vars);
      }

      if (
        effectiveLanguage === 'fr' ||
        effectiveLanguage === 'it' ||
        effectiveLanguage === 'es' ||
        effectiveLanguage === 'ar'
      ) {
        const dictHit = TRANSLATIONS[effectiveLanguage][canonical];
        if (dictHit !== undefined) {
          return interpolate(dictHit, vars);
        }
        // If Admin route requested raw French and canonical was mapped from French, keep original French
        if (effectiveLanguage === 'fr' && INTERNAL_TO_EN[text]) {
          return interpolate(text, vars);
        }
      }

      const cached = dynamicCache[effectiveLanguage]?.[canonical.trim()];
      if (cached !== undefined) {
        return interpolate(cached, vars);
      }

      queueTranslation(canonical, effectiveLanguage, 'en');
      return interpolate(canonical, vars);
    },
    [effectiveLanguage, dynamicCache, queueTranslation]
  );

  const tDynamic = useCallback(
    (rawText: string): string => {
      if (!rawText || !rawText.trim()) return rawText;
      if (isAdminRoute) return rawText;

      const internalMapped = INTERNAL_TO_EN[rawText];
      if (internalMapped) {
        return t(internalMapped);
      }

      if (
        effectiveLanguage === 'fr' ||
        effectiveLanguage === 'it' ||
        effectiveLanguage === 'es' ||
        effectiveLanguage === 'ar'
      ) {
        const dictHit = TRANSLATIONS[effectiveLanguage][rawText];
        if (dictHit !== undefined) return dictHit;
      }

      const cached = dynamicCache[effectiveLanguage]?.[rawText.trim()];
      if (cached !== undefined) {
        return cached;
      }

      // Skip queueing pure numbers, URLs, or email addresses
      const trimmed = rawText.trim();
      if (
        /^[\d\s.,:+/%-]+$/.test(trimmed) ||
        /^https?:\/\//i.test(trimmed) ||
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
      ) {
        return rawText;
      }

      // For English mother view, only translate text if it contains non-ASCII accented characters
      // or French-specific characters (like custom Admin-written French product descriptions/replies)
      if (effectiveLanguage === 'en') {
        const looksNonEnglish =
          /[àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ]/.test(trimmed) ||
          /\b(avec|pour|depuis|votre|abonnement|chaînes|compte|client|paiement|livraison|activé|attente|merci)\b/i.test(
            trimmed
          );
        if (!looksNonEnglish) return rawText;
      }

      queueTranslation(trimmed, effectiveLanguage, 'auto');
      return rawText;
    },
    [isAdminRoute, effectiveLanguage, dynamicCache, t, queueTranslation]
  );

  const tStatus = useCallback(
    (status: string): string => {
      const canonical = INTERNAL_TO_EN[status] ?? status;
      return t(canonical);
    },
    [t]
  );

  const localizeProduct = useCallback(
    (product: Product): Product => {
      if (isAdminRoute) {
        return PRODUCT_CATALOG_I18N[product.id]
          ? translateProductStatic(product, 'fr')
          : product;
      }

      const builtinMap = PRODUCT_CATALOG_I18N[product.id];
      if (builtinMap) {
        // Check if Admin modified description away from all built-in versions
        const isDefaultDesc = Object.values(builtinMap).some(
          (entry) => entry.description === product.description
        );
        const enProduct = translateProductStatic(product, 'en');

        if (STATIC_DICT_LANGUAGES.has(effectiveLanguage)) {
          const stat = translateProductStatic(
            product,
            effectiveLanguage as CoreLangCode
          );
          if (!isDefaultDesc) {
            return { ...stat, description: tDynamic(product.description) };
          }
          return stat;
        }

        // World language outside core 5: translate English product copy via tDynamic
        return {
          ...enProduct,
          shortTagline: tDynamic(enProduct.shortTagline),
          categoryLabel: tDynamic(enProduct.categoryLabel),
          deliverySpeed: tDynamic(enProduct.deliverySpeed),
          warranty: tDynamic(enProduct.warranty),
          description: isDefaultDesc
            ? tDynamic(enProduct.description)
            : tDynamic(product.description),
          features: enProduct.features.map((f) => tDynamic(f)),
          accountTypes: enProduct.accountTypes.map((acc) => ({
            ...acc,
            label: tDynamic(acc.label),
            description: tDynamic(acc.description),
          })),
          specs: enProduct.specs.map((sp) => ({
            label: tDynamic(sp.label),
            value: tDynamic(sp.value),
          })),
          activationGuide: enProduct.activationGuide
            ? tDynamic(enProduct.activationGuide)
            : undefined,
        };
      }

      // Custom Admin-added product
      return {
        ...product,
        shortTagline: tDynamic(product.shortTagline),
        categoryLabel: tDynamic(product.categoryLabel),
        deliverySpeed: tDynamic(product.deliverySpeed),
        warranty: tDynamic(product.warranty),
        description: tDynamic(product.description),
        features: product.features.map((f) => tDynamic(f)),
        accountTypes: product.accountTypes.map((acc) => ({
          ...acc,
          label: tDynamic(acc.label),
          description: tDynamic(acc.description),
        })),
        specs: product.specs.map((sp) => ({
          label: tDynamic(sp.label),
          value: tDynamic(sp.value),
        })),
        activationGuide: product.activationGuide
          ? tDynamic(product.activationGuide)
          : undefined,
      };
    },
    [isAdminRoute, effectiveLanguage, tDynamic]
  );

  const getLocalizedFaq = useCallback((): LocalizedFaqItem[] => {
    if (STATIC_DICT_LANGUAGES.has(effectiveLanguage)) {
      return FAQ_I18N[effectiveLanguage as CoreLangCode] ?? FAQ_I18N.en;
    }
    return FAQ_I18N.en.map((item) => ({
      question: tDynamic(item.question),
      answer: tDynamic(item.answer),
    }));
  }, [effectiveLanguage, tDynamic]);

  const value = useMemo<LanguageContextType>(
    () => ({
      language,
      effectiveLanguage,
      languageMeta,
      dir,
      isAdminRoute,
      isTranslating,
      coreLanguages: CORE_LANGUAGES,
      allLanguages: ALL_WORLD_LANGUAGES,
      setLanguage,
      t,
      tDynamic,
      tStatus,
      localizeProduct,
      getLocalizedFaq,
    }),
    [
      language,
      effectiveLanguage,
      languageMeta,
      dir,
      isAdminRoute,
      isTranslating,
      setLanguage,
      t,
      tDynamic,
      tStatus,
      localizeProduct,
      getLocalizedFaq,
    ]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
