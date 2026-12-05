'use client';

/**
 * Clean persistence abstraction for NEXORA Storefront & Admin.
 *
 * Currently backed by browser localStorage + StorageEvent cross-tab sync.
 * When connecting Supabase or MongoDB later, implement `StoreRepository`
 * against your `/api/*` routes or DB client and swap `storeRepository` here
 * without modifying any UI component.
 */

export const STORE_STORAGE_KEYS = {
  products: 'nexora_products_v2',
  seededSonic: 'nexora_seeded_sonictv_v1',
  cart: 'nexora_cart_v2',
  clientAccounts: 'nexora_client_accounts_v2',
  user: 'nexora_user_v2',
  orders: 'nexora_orders_v2',
  adminAuth: 'nexora_admin_auth_v1',
  paymentConfig: 'nexora_payment_config_v1',
  supportMessages: 'nexora_support_messages_v1',
  complaints: 'nexora_complaints_v1',
  chatbotThreads: 'nexora_chatbot_threads_v1',
  chatbotSessionId: 'nexora_chatbot_session_v1',
  brandMaxStreamMigrated: 'nexora_brand_maxstream_v1',
  logoMaxStream202612Migrated: 'nexora_logo_maxstream_202612_v1',
  paymentBinanceReal202612Migrated: 'nexora_payment_binance_real_202612_v1',
  telegramMaxstram202612Migrated: 'nexora_telegram_maxstram_202612_v1',
  taglineIptvStore202612Migrated: 'nexora_tagline_iptvstore_202612_v1',
  showcaseMaxxstram202612Migrated: 'nexora_showcase_maxxstram_202612_v1',
  brandMaxxstram202612Migrated: 'nexora_brand_maxxstram_202612_v1',
  catalogMovieTopShark202612Migrated: 'nexora_movietop13_shark18_202612_v1',
  catalogOrderAlphaAcs3rd202612Migrated: 'nexora_order_alphaacs_3rd_202612_v1',
  catalogSonic4th202612Migrated: 'nexora_sonic_4th_202612_v1',
  catalogSmartx24k4th202612Migrated: 'nexora_smartx24k_4th_202612_v1',
  catalogSmartx24k5thAfterSonic202612Migrated:
    'nexora_smartx24k_5th_after_sonic_202612_v1',
  catalogOnly5Top202612Migrated: 'nexora_catalog_only5_202612_v1',
  catalogMatadorXstreamMmtvMistar202612Migrated:
    'nexora_catalog_matador_xstream_mmtv_mistar_202612_v1',
  prices202612Migrated: 'nexora_prices_2026_12_v1',
  pricesFinal202612Migrated: 'nexora_prices_final_2026_12_v1',
  alphaAcsImg202612Migrated: 'nexora_alpha_acs_img_202612_v1',
  seededCatalog202612: 'nexora_seeded_streamx2_exstrem_smartx2_v1',
  seededCatalog202612Batch2: 'nexora_seeded_alphaacs_smartx24k_v1',
} as const;

export const LEGACY_AFFILIATE_KEYS = [
  'nexora_affiliates_v1',
  'nexora_affiliate_auth_v1',
  'nexora_wholesale_tiers_v1',
  'nexora_wholesale_orders_v1',
  'nexora_affiliate_withdrawals_v1',
  'nexora_reseller_orders_v1',
] as const;

export type StoreStorageKey =
  (typeof STORE_STORAGE_KEYS)[keyof typeof STORE_STORAGE_KEYS];

export interface StoreRepository {
  readJson<T>(key: StoreStorageKey): T | null;
  writeJson<T>(key: StoreStorageKey, value: T): void;
  readRaw(key: StoreStorageKey): string | null;
  writeRaw(key: StoreStorageKey, value: string): void;
  remove(key: string): void;
  subscribeExternalChanges(
    onChange: (key: string, rawNewValue: string | null) => void
  ): () => void;
  purgeKeys(keys: readonly string[]): void;
}

class LocalStoreRepository implements StoreRepository {
  readRaw(key: StoreStorageKey): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  writeRaw(key: StoreStorageKey, value: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore quota / private browsing errors
    }
  }

  readJson<T>(key: StoreStorageKey): T | null {
    const raw = this.readRaw(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  writeJson<T>(key: StoreStorageKey, value: T): void {
    try {
      this.writeRaw(key, JSON.stringify(value));
    } catch {
      // Ignore serialization / quota errors
    }
  }

  remove(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }

  subscribeExternalChanges(
    onChange: (key: string, rawNewValue: string | null) => void
  ): () => void {
    if (typeof window === 'undefined') return () => {};
    const handler = (e: StorageEvent) => {
      if (!e.key) return;
      onChange(e.key, e.newValue);
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }

  purgeKeys(keys: readonly string[]): void {
    keys.forEach((k) => this.remove(k));
  }
}

export const storeRepository: StoreRepository = new LocalStoreRepository();
