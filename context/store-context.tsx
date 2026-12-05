'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdminAccountStockItem,
  ChatbotMessage,
  ChatbotThread,
  ChatbotThreadStatus,
  ClientAccount,
  ClientComplaint,
  ClientSubscription,
  ComplaintCategory,
  ComplaintStatus,
  DemoOrder,
  INITIAL_CLIENT_ACCOUNTS,
  INITIAL_DEMO_ORDERS,
  OrderActivationGuide,
  OrderChatMessage,
  Product,
  PRODUCTS,
  buildStandardDurations,
  resolveDurationOption,
} from '@/lib/data';
import {
  LEGACY_AFFILIATE_KEYS,
  STORE_STORAGE_KEYS,
  storeRepository,
} from '@/lib/store-repository';
import { useLanguage } from '@/context/language-context';

export interface CartItem {
  key: string;
  productId: string;
  durationId: string;
  durationLabel: string;
  accountTypeId: string;
  accountTypeLabel: string;
  unitPriceUsdt: number;
  quantity: number;
}

export interface DemoUser {
  name: string;
  email: string;
  telegram: string;
  preferredNetwork: 'TRC20' | 'Binance Pay' | 'BEP20';
}

export interface PromoCodeRule {
  code: string;
  discountPercent: number;
  active: boolean;
}

export const DEFAULT_PROMO_CODES: PromoCodeRule[] = [
  { code: 'MAXXSTRAM10', discountPercent: 10, active: true },
  { code: 'MAXSTREAM10', discountPercent: 10, active: true },
  { code: 'NEXORA10', discountPercent: 10, active: true },
  { code: 'VIP10', discountPercent: 10, active: true },
  { code: 'BINANCE5', discountPercent: 5, active: true },
];

export interface PaymentConfig {
  siteName: string;
  siteTagline: string;
  siteLogoUrl?: string;
  binancePayId: string;
  binanceAccountName: string;
  trc20Address: string;
  binanceQrImageUrl?: string;
  trc20QrImageUrl?: string;
  telegramSupportInput?: string;
  heroShowcaseImageUrl?: string;
  heroShowcaseFit?: 'cover' | 'contain';
  promoCodes?: PromoCodeRule[];
}

export interface SupportContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  status: 'Nouveau' | 'Traité';
}

export const DEFAULT_LOGO_URL =
  '/assets/aistudio/IMG-20261203-WA0016_1__8485a017.jpg';

export const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  siteName: 'Maxxstram',
  siteTagline: 'IPTV Store',
  siteLogoUrl: DEFAULT_LOGO_URL,
  binancePayId: '492647840',
  binanceAccountName: 'Tunisia_Dwn',
  trc20Address: '0xdf501c7200f2391ac91f0fc8c3b2f6b75b87f23a',
  binanceQrImageUrl: '/assets/aistudio/IMG-20261202-WA0002_0de64bcc.jpg',
  trc20QrImageUrl: '/assets/aistudio/IMG-20261202-WA0003_2547e309.jpg',
  telegramSupportInput: 'https://t.me/Maxstram',
  heroShowcaseImageUrl: '',
  heroShowcaseFit: 'cover',
  promoCodes: DEFAULT_PROMO_CODES,
};

interface StoreContextValue {
  isHydrated: boolean;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  promoCode: string;
  discountRate: number;
  discountAmount: number;
  cartTotal: number;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  addToCart: (
    product: Product,
    durationId?: string,
    accountTypeId?: string,
    quantity?: number
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  updateCartItemDuration: (key: string, newDurationIdOrMonths: string | number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  user: DemoUser | null;
  currentClientAccount: ClientAccount | null;
  clientAccounts: ClientAccount[];
  loginClient: (email: string, password: string) => { ok: boolean; message: string };
  logoutUser: () => void;
  updateUserProfile: (updates: Partial<DemoUser>) => void;
  orders: DemoOrder[];
  addOrder: (order: DemoOrder) => void;
  getOrderById: (id: string) => DemoOrder | undefined;
  submitOrderProof: (
    orderId: string,
    proofImageUrl: string,
    proofFileName: string,
    txReference?: string
  ) => void;
  sendOrderChatMessage: (
    orderId: string,
    text: string,
    sender?: 'client' | 'owner' | 'system'
  ) => void;
  markOrderChatReadByAdmin: (orderId: string) => void;
  markOrderActivated: (
    orderId: string,
    delivery?: {
      login?: string;
      secret?: string;
      guideText?: string;
    }
  ) => void;
  updateClientSubscriptionDelivery: (
    clientEmail: string,
    subscriptionId: string,
    delivery: {
      deliveredLogin?: string;
      deliveredSecret?: string;
      activationGuide?: string;
    }
  ) => void;
  products: Product[];
  getProductById: (id: string) => Product | undefined;
  adminLoggedIn: boolean;
  loginAdmin: (id: string, password: string) => boolean;
  logoutAdmin: () => void;
  addProduct: (product: Product) => void;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  addAccountStockToProduct: (
    productId: string,
    account: AdminAccountStockItem
  ) => void;
  removeAccountStockFromProduct: (productId: string, accountId: string) => void;
  paymentConfig: PaymentConfig;
  updatePaymentConfig: (updates: Partial<PaymentConfig>) => void;
  resetPaymentConfig: () => void;
  supportMessages: SupportContactMessage[];
  addSupportMessage: (msg: {
    name: string;
    email: string;
    message: string;
  }) => void;
  markSupportMessageRead: (id: string) => void;
  deleteSupportMessage: (id: string) => void;
  complaints: ClientComplaint[];
  addComplaint: (input: {
    subscriptionId: string;
    orderId: string;
    productName: string;
    category: ComplaintCategory;
    subject: string;
    message: string;
  }) => { ok: boolean; message: string };
  replyToComplaint: (
    complaintId: string,
    replyText: string,
    status?: ComplaintStatus
  ) => void;
  updateComplaintStatus: (complaintId: string, status: ComplaintStatus) => void;
  deleteComplaint: (complaintId: string) => void;
  chatbotThreads: ChatbotThread[];
  visitorThreadId: string;
  currentVisitorThread: ChatbotThread | null;
  sendVisitorChatMessage: (
    text: string,
    visitorName?: string,
    visitorContact?: string
  ) => void;
  markVisitorChatReadByVisitor: () => void;
  replyToChatbotThread: (threadId: string, text: string) => void;
  markChatbotThreadStatus: (threadId: string, status: ChatbotThreadStatus) => void;
  deleteChatbotThread: (threadId: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const DEFAULT_CART: CartItem[] = [];

function nowTime() {
  return new Date().toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function normalizeProductsList(rawProducts: Product[]): Product[] {
  return rawProducts.map((p) => {
    const def = PRODUCTS.find((d) => d.id === p.id);
    const annual =
      p.durations?.find((d) => d.months === 12 || d.id === '12m') ??
      def?.durations[0] ??
      p.durations?.[0];
    const annualPrice = annual?.priceUsdt ?? p.startingPriceUsdt;
    return {
      ...p,
      imageUrl: p.imageUrl ?? def?.imageUrl,
      startingPriceUsdt: annualPrice,
      durations: [
        { id: '12m', label: '12 Mois', months: 12, priceUsdt: annualPrice },
      ],
      activationGuide: p.activationGuide ?? def?.activationGuide,
    };
  });
}

function normalizePaymentConfigPayload(
  raw: Partial<PaymentConfig> & { affiliateEnabled?: unknown }
): PaymentConfig {
  const { affiliateEnabled: _removedAffiliateFlag, ...clean } = raw;
  void _removedAffiliateFlag;
  const promoList = Array.isArray(clean.promoCodes)
    ? clean.promoCodes
        .filter(
          (r): r is PromoCodeRule =>
            Boolean(r) &&
            typeof r.code === 'string' &&
            r.code.trim().length > 0 &&
            typeof r.discountPercent === 'number' &&
            Number.isFinite(r.discountPercent) &&
            r.discountPercent > 0 &&
            r.discountPercent <= 90
        )
        .map((r) => ({
          code: r.code.trim().toUpperCase(),
          discountPercent: Math.round(r.discountPercent),
          active: r.active !== false,
        }))
    : DEFAULT_PROMO_CODES;

  return {
    ...DEFAULT_PAYMENT_CONFIG,
    ...clean,
    siteName: clean.siteName?.trim() || DEFAULT_PAYMENT_CONFIG.siteName,
    siteTagline: clean.siteTagline ?? DEFAULT_PAYMENT_CONFIG.siteTagline,
    siteLogoUrl:
      clean.siteLogoUrl !== undefined
        ? clean.siteLogoUrl
        : DEFAULT_PAYMENT_CONFIG.siteLogoUrl,
    telegramSupportInput:
      clean.telegramSupportInput ?? DEFAULT_PAYMENT_CONFIG.telegramSupportInput,
    heroShowcaseImageUrl: clean.heroShowcaseImageUrl ?? '',
    heroShowcaseFit:
      clean.heroShowcaseFit === 'contain' ? 'contain' : 'cover',
    promoCodes: promoList,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { t, tStatus } = useLanguage();
  const [cart, setCart] = useState<CartItem[]>(DEFAULT_CART);
  const [promoCode, setPromoCode] = useState<string>('');
  const [discountRate, setDiscountRate] = useState<number>(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [user, setUser] = useState<DemoUser | null>(null);
  const [clientAccounts, setClientAccounts] = useState<ClientAccount[]>(
    INITIAL_CLIENT_ACCOUNTS
  );
  const [orders, setOrders] = useState<DemoOrder[]>(INITIAL_DEMO_ORDERS);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [adminLoggedIn, setAdminLoggedIn] = useState<boolean>(false);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(
    DEFAULT_PAYMENT_CONFIG
  );
  const [supportMessages, setSupportMessages] = useState<SupportContactMessage[]>(
    []
  );
  const [complaints, setComplaints] = useState<ClientComplaint[]>([]);
  const [chatbotThreads, setChatbotThreads] = useState<ChatbotThread[]>([]);
  const [visitorThreadId, setVisitorThreadId] = useState<string>('');

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const pricesMigrated =
          storeRepository.readRaw(STORE_STORAGE_KEYS.prices202612Migrated) ===
          '1';
        const pricesFinalMigrated =
          storeRepository.readRaw(
            STORE_STORAGE_KEYS.pricesFinal202612Migrated
          ) === '1';

        let normalizedProducts: Product[] = PRODUCTS;
        const parsedProducts = storeRepository.readJson<Product[]>(
          STORE_STORAGE_KEYS.products
        );
        if (parsedProducts) {
          normalizedProducts = normalizeProductsList(parsedProducts);
          if (!storeRepository.readRaw(STORE_STORAGE_KEYS.seededSonic)) {
            const sonicDef = PRODUCTS.find((d) => d.id === 'prod-sonic-tv');
            if (
              sonicDef &&
              !normalizedProducts.some((p) => p.id === 'prod-sonic-tv')
            ) {
              normalizedProducts = [...normalizedProducts, sonicDef];
            }
            storeRepository.writeRaw(STORE_STORAGE_KEYS.seededSonic, '1');
          }
          if (!storeRepository.readRaw(STORE_STORAGE_KEYS.seededCatalog202612)) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.seededCatalog202612,
              '1'
            );
          }
          if (
            !storeRepository.readRaw(
              STORE_STORAGE_KEYS.seededCatalog202612Batch2
            )
          ) {
            const batch2Ids = [
              'prod-alpha-acs-iptv',
              'prod-smartx2-4k-iptv',
            ];
            let appended = false;
            for (const newId of batch2Ids) {
              const def = PRODUCTS.find((d) => d.id === newId);
              if (def && !normalizedProducts.some((p) => p.id === newId)) {
                normalizedProducts = [...normalizedProducts, def];
                appended = true;
              }
            }
            if (appended) {
              storeRepository.writeJson(
                STORE_STORAGE_KEYS.products,
                normalizedProducts
              );
            }
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.seededCatalog202612Batch2,
              '1'
            );
          }
          const movieTopSharkMigrated =
            storeRepository.readRaw(
              STORE_STORAGE_KEYS.catalogMovieTopShark202612Migrated
            ) === '1';
          const alphaAcs3rdMigrated =
            storeRepository.readRaw(
              STORE_STORAGE_KEYS.catalogOrderAlphaAcs3rd202612Migrated
            ) === '1';
          const sonic4thMigrated =
            storeRepository.readRaw(
              STORE_STORAGE_KEYS.catalogSonic4th202612Migrated
            ) === '1';
          const smartx24k4thMigrated =
            storeRepository.readRaw(
              STORE_STORAGE_KEYS.catalogSmartx24k4th202612Migrated
            ) === '1';
          const smartx24k5thAfterSonicMigrated =
            storeRepository.readRaw(
              STORE_STORAGE_KEYS.catalogSmartx24k5thAfterSonic202612Migrated
            ) === '1';
          const only5TopMigrated =
            storeRepository.readRaw(
              STORE_STORAGE_KEYS.catalogOnly5Top202612Migrated
            ) === '1';
          const matadorBatchMigrated =
            storeRepository.readRaw(
              STORE_STORAGE_KEYS.catalogMatadorXstreamMmtvMistar202612Migrated
            ) === '1';
          const alphaAcsImgMigrated =
            storeRepository.readRaw(
              STORE_STORAGE_KEYS.alphaAcsImg202612Migrated
            ) === '1';
          if (!pricesMigrated) {
            normalizedProducts = normalizedProducts.map((p) => {
              const def = PRODUCTS.find((d) => d.id === p.id);
              if (!def) return p;
              return {
                ...p,
                startingPriceUsdt: def.startingPriceUsdt,
                durations: def.durations,
                accountTypes: (p.accountTypes ?? def.accountTypes).map((acc) => {
                  const defAcc = def.accountTypes.find((da) => da.id === acc.id);
                  return defAcc
                    ? { ...acc, priceDelta: defAcc.priceDelta }
                    : acc;
                }),
              };
            });
            storeRepository.writeJson(
              STORE_STORAGE_KEYS.products,
              normalizedProducts
            );
          }
          if (!movieTopSharkMigrated) {
            normalizedProducts = normalizedProducts.map((p) => {
              if (p.id === 'prod-movietop-iptv') {
                return {
                  ...p,
                  startingPriceUsdt: 13,
                  durations: buildStandardDurations(13),
                  isPopularHome: true,
                };
              }
              if (p.id === 'prod-shark-iptv') {
                const curImg = (p.imageUrl ?? '').trim();
                const shouldUpdateImg =
                  !curImg ||
                  curImg === '/assets/aistudio/IMG-20261129-WA0000_ed932cf5.jpg';
                return {
                  ...p,
                  startingPriceUsdt: 18,
                  durations: buildStandardDurations(18),
                  isPopularHome: true,
                  imageUrl: shouldUpdateImg
                    ? '/assets/aistudio/IMG-20261203-WA0007_1__04da327a.jpg'
                    : p.imageUrl,
                };
              }
              return p;
            });

            const movieTopProd = normalizedProducts.find(
              (p) => p.id === 'prod-movietop-iptv'
            );
            const sharkProd = normalizedProducts.find(
              (p) => p.id === 'prod-shark-iptv'
            );
            const restProds = normalizedProducts.filter(
              (p) =>
                p.id !== 'prod-movietop-iptv' && p.id !== 'prod-shark-iptv'
            );
            normalizedProducts = [
              ...(movieTopProd ? [movieTopProd] : []),
              ...(sharkProd ? [sharkProd] : []),
              ...restProds,
            ];

            storeRepository.writeJson(
              STORE_STORAGE_KEYS.products,
              normalizedProducts
            );
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.catalogMovieTopShark202612Migrated,
              '1'
            );
          }
          if (!alphaAcs3rdMigrated) {
            const movieTopProd = normalizedProducts.find(
              (p) => p.id === 'prod-movietop-iptv'
            );
            const sharkProd = normalizedProducts.find(
              (p) => p.id === 'prod-shark-iptv'
            );
            const alphaAcsProd =
              normalizedProducts.find((p) => p.id === 'prod-alpha-acs-iptv') ??
              PRODUCTS.find((p) => p.id === 'prod-alpha-acs-iptv');
            const restProds = normalizedProducts.filter(
              (p) =>
                p.id !== 'prod-movietop-iptv' &&
                p.id !== 'prod-shark-iptv' &&
                p.id !== 'prod-alpha-acs-iptv'
            );
            normalizedProducts = [
              ...(movieTopProd ? [movieTopProd] : []),
              ...(sharkProd ? [sharkProd] : []),
              ...(alphaAcsProd ? [{ ...alphaAcsProd, isPopularHome: true }] : []),
              ...restProds,
            ];

            storeRepository.writeJson(
              STORE_STORAGE_KEYS.products,
              normalizedProducts
            );
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.catalogOrderAlphaAcs3rd202612Migrated,
              '1'
            );
          }
          if (!sonic4thMigrated) {
            normalizedProducts = normalizedProducts.map((p) => {
              if (p.id !== 'prod-sonic-tv') return p;
              const curImg = (p.imageUrl ?? '').trim();
              const shouldUpdateImg =
                !curImg ||
                curImg === '/assets/aistudio/IMG-20261130-WA0001_627f7f84.jpg';
              return {
                ...p,
                badge: 'Nouveau',
                isPopularHome: true,
                imageUrl: shouldUpdateImg
                  ? '/assets/aistudio/IMG-20261130-WA0000_1__b400e4bd.jpg'
                  : p.imageUrl,
              };
            });

            const movieTopProd = normalizedProducts.find(
              (p) => p.id === 'prod-movietop-iptv'
            );
            const sharkProd = normalizedProducts.find(
              (p) => p.id === 'prod-shark-iptv'
            );
            const alphaAcsProd = normalizedProducts.find(
              (p) => p.id === 'prod-alpha-acs-iptv'
            );
            const sonicProd =
              normalizedProducts.find((p) => p.id === 'prod-sonic-tv') ??
              PRODUCTS.find((p) => p.id === 'prod-sonic-tv');
            const restProds = normalizedProducts.filter(
              (p) =>
                p.id !== 'prod-movietop-iptv' &&
                p.id !== 'prod-shark-iptv' &&
                p.id !== 'prod-alpha-acs-iptv' &&
                p.id !== 'prod-sonic-tv'
            );
            normalizedProducts = [
              ...(movieTopProd ? [movieTopProd] : []),
              ...(sharkProd ? [sharkProd] : []),
              ...(alphaAcsProd ? [alphaAcsProd] : []),
              ...(sonicProd ? [sonicProd] : []),
              ...restProds,
            ];

            storeRepository.writeJson(
              STORE_STORAGE_KEYS.products,
              normalizedProducts
            );
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.catalogSonic4th202612Migrated,
              '1'
            );
          }
          if (!smartx24k4thMigrated) {
            const movieTopProd = normalizedProducts.find(
              (p) => p.id === 'prod-movietop-iptv'
            );
            const sharkProd = normalizedProducts.find(
              (p) => p.id === 'prod-shark-iptv'
            );
            const alphaAcsProd = normalizedProducts.find(
              (p) => p.id === 'prod-alpha-acs-iptv'
            );
            const smartx24kProd =
              normalizedProducts.find((p) => p.id === 'prod-smartx2-4k-iptv') ??
              PRODUCTS.find((p) => p.id === 'prod-smartx2-4k-iptv');
            const sonicProd = normalizedProducts.find(
              (p) => p.id === 'prod-sonic-tv'
            );
            const restProds = normalizedProducts.filter(
              (p) =>
                p.id !== 'prod-movietop-iptv' &&
                p.id !== 'prod-shark-iptv' &&
                p.id !== 'prod-alpha-acs-iptv' &&
                p.id !== 'prod-smartx2-4k-iptv' &&
                p.id !== 'prod-sonic-tv'
            );
            normalizedProducts = [
              ...(movieTopProd ? [movieTopProd] : []),
              ...(sharkProd ? [sharkProd] : []),
              ...(alphaAcsProd ? [alphaAcsProd] : []),
              ...(smartx24kProd
                ? [{ ...smartx24kProd, isPopularHome: true }]
                : []),
              ...(sonicProd ? [sonicProd] : []),
              ...restProds,
            ];

            storeRepository.writeJson(
              STORE_STORAGE_KEYS.products,
              normalizedProducts
            );
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.catalogSmartx24k4th202612Migrated,
              '1'
            );
          }
          if (!smartx24k5thAfterSonicMigrated) {
            const movieTopProd = normalizedProducts.find(
              (p) => p.id === 'prod-movietop-iptv'
            );
            const sharkProd = normalizedProducts.find(
              (p) => p.id === 'prod-shark-iptv'
            );
            const alphaAcsProd = normalizedProducts.find(
              (p) => p.id === 'prod-alpha-acs-iptv'
            );
            const sonicProd =
              normalizedProducts.find((p) => p.id === 'prod-sonic-tv') ??
              PRODUCTS.find((p) => p.id === 'prod-sonic-tv');
            const smartx24kProd =
              normalizedProducts.find((p) => p.id === 'prod-smartx2-4k-iptv') ??
              PRODUCTS.find((p) => p.id === 'prod-smartx2-4k-iptv');
            const restProds = normalizedProducts.filter(
              (p) =>
                p.id !== 'prod-movietop-iptv' &&
                p.id !== 'prod-shark-iptv' &&
                p.id !== 'prod-alpha-acs-iptv' &&
                p.id !== 'prod-sonic-tv' &&
                p.id !== 'prod-smartx2-4k-iptv'
            );
            normalizedProducts = [
              ...(movieTopProd ? [movieTopProd] : []),
              ...(sharkProd ? [sharkProd] : []),
              ...(alphaAcsProd ? [alphaAcsProd] : []),
              ...(sonicProd ? [{ ...sonicProd, isPopularHome: true }] : []),
              ...(smartx24kProd
                ? [{ ...smartx24kProd, isPopularHome: true }]
                : []),
              ...restProds,
            ];

            storeRepository.writeJson(
              STORE_STORAGE_KEYS.products,
              normalizedProducts
            );
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.catalogSmartx24k5thAfterSonic202612Migrated,
              '1'
            );
          }
          if (!only5TopMigrated) {
            const removedIds = new Set([
              'prod-alpha-iptv',
              'prod-streamx2-iptv',
              'prod-exstrem-iptv',
              'prod-smartx2-iptv',
            ]);
            const remaining = normalizedProducts.filter(
              (p) => !removedIds.has(p.id)
            );
            const movieTopProd =
              remaining.find((p) => p.id === 'prod-movietop-iptv') ??
              PRODUCTS.find((p) => p.id === 'prod-movietop-iptv');
            const sharkProd =
              remaining.find((p) => p.id === 'prod-shark-iptv') ??
              PRODUCTS.find((p) => p.id === 'prod-shark-iptv');
            const alphaAcsProd =
              remaining.find((p) => p.id === 'prod-alpha-acs-iptv') ??
              PRODUCTS.find((p) => p.id === 'prod-alpha-acs-iptv');
            const sonicProd =
              remaining.find((p) => p.id === 'prod-sonic-tv') ??
              PRODUCTS.find((p) => p.id === 'prod-sonic-tv');
            const smartx24kProd =
              remaining.find((p) => p.id === 'prod-smartx2-4k-iptv') ??
              PRODUCTS.find((p) => p.id === 'prod-smartx2-4k-iptv');
            const customProds = remaining.filter(
              (p) =>
                p.id !== 'prod-movietop-iptv' &&
                p.id !== 'prod-shark-iptv' &&
                p.id !== 'prod-alpha-acs-iptv' &&
                p.id !== 'prod-sonic-tv' &&
                p.id !== 'prod-smartx2-4k-iptv'
            );
            normalizedProducts = [
              ...(movieTopProd ? [movieTopProd] : []),
              ...(sharkProd ? [sharkProd] : []),
              ...(alphaAcsProd ? [alphaAcsProd] : []),
              ...(sonicProd ? [{ ...sonicProd, isPopularHome: true }] : []),
              ...(smartx24kProd
                ? [{ ...smartx24kProd, isPopularHome: true }]
                : []),
              ...customProds,
            ];

            storeRepository.writeJson(
              STORE_STORAGE_KEYS.products,
              normalizedProducts
            );
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.catalogOnly5Top202612Migrated,
              '1'
            );
          }
          if (!matadorBatchMigrated) {
            const newBatchIds = [
              'prod-matador-pro',
              'prod-xstream-iptv',
              'prod-mmtv-iptv',
              'prod-mistar-iptv',
            ];
            let changed = false;
            for (const newId of newBatchIds) {
              const def = PRODUCTS.find((d) => d.id === newId);
              if (def && !normalizedProducts.some((p) => p.id === newId)) {
                normalizedProducts = [...normalizedProducts, def];
                changed = true;
              }
            }
            if (changed) {
              storeRepository.writeJson(
                STORE_STORAGE_KEYS.products,
                normalizedProducts
              );
            }
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.catalogMatadorXstreamMmtvMistar202612Migrated,
              '1'
            );
          }
          if (!pricesFinalMigrated) {
            const finalizedPriceById: Record<string, number> = {
              'prod-movietop-iptv': 13,
              'prod-matador-pro': 10,
              'prod-xstream-iptv': 11,
              'prod-mmtv-iptv': 10,
              'prod-mistar-iptv': 10,
              'prod-sonic-tv': 12,
              'prod-shark-iptv': 18,
              'prod-smartx2-4k-iptv': 16,
              'prod-alpha-acs-iptv': 26,
            };
            normalizedProducts = normalizedProducts.map((p) => {
              const targetPrice = finalizedPriceById[p.id];
              if (targetPrice === undefined) return p;
              return {
                ...p,
                startingPriceUsdt: targetPrice,
                durations: buildStandardDurations(targetPrice),
              };
            });
            storeRepository.writeJson(
              STORE_STORAGE_KEYS.products,
              normalizedProducts
            );
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.pricesFinal202612Migrated,
              '1'
            );
          }
          if (!alphaAcsImgMigrated) {
            let imgChanged = false;
            normalizedProducts = normalizedProducts.map((p) => {
              if (p.id !== 'prod-alpha-acs-iptv') return p;
              const curImg = (p.imageUrl ?? '').trim();
              if (
                !curImg ||
                curImg === '/assets/aistudio/IMG-20261203-WA0001_c7cb0e6d.jpg'
              ) {
                imgChanged = true;
                return {
                  ...p,
                  imageUrl:
                    '/assets/aistudio/IMG-20261204-WA0000_6ffd117b.jpg',
                };
              }
              return p;
            });
            if (imgChanged) {
              storeRepository.writeJson(
                STORE_STORAGE_KEYS.products,
                normalizedProducts
              );
            }
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.alphaAcsImg202612Migrated,
              '1'
            );
          }
          setProducts(normalizedProducts);
        } else {
          if (!pricesFinalMigrated) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.pricesFinal202612Migrated,
              '1'
            );
          }
          storeRepository.writeRaw(
            STORE_STORAGE_KEYS.alphaAcsImg202612Migrated,
            '1'
          );
        }

        const parsedCart = storeRepository.readJson<CartItem[]>(
          STORE_STORAGE_KEYS.cart
        );
        if (parsedCart) {
          const validProductIds = new Set(normalizedProducts.map((p) => p.id));
          const filteredCart = parsedCart.filter((item) =>
            validProductIds.has(item.productId)
          );
          let cartUpdated =
            !pricesMigrated ||
            !pricesFinalMigrated ||
            filteredCart.length !== parsedCart.length;
          const nextCart = filteredCart.map((item) => {
            const matchedProd = normalizedProducts.find(
              (p) => p.id === item.productId
            );
            const annualPrice =
              matchedProd?.durations[0]?.priceUsdt ?? item.unitPriceUsdt;
            const acc = matchedProd?.accountTypes.find(
              (a) => a.id === item.accountTypeId
            );
            const expectedUnitPrice = matchedProd
              ? annualPrice + (acc?.priceDelta ?? 0)
              : item.unitPriceUsdt;

            const isRepricedTarget =
              item.unitPriceUsdt !== expectedUnitPrice;

            if (
              pricesMigrated &&
              pricesFinalMigrated &&
              !isRepricedTarget &&
              item.durationId === '12m' &&
              item.durationLabel === '12 Mois'
            ) {
              return item;
            }
            cartUpdated = true;
            return {
              ...item,
              key: `${item.productId}__12m__${item.accountTypeId}`,
              durationId: '12m',
              durationLabel: '12 Mois',
              unitPriceUsdt: expectedUnitPrice,
            };
          });
          if (cartUpdated) {
            storeRepository.writeJson(STORE_STORAGE_KEYS.cart, nextCart);
          }
          setCart(nextCart);
        }

        const savedAccounts = storeRepository.readJson<ClientAccount[]>(
          STORE_STORAGE_KEYS.clientAccounts
        );
        if (savedAccounts) {
          const seedPriceBySubId: Record<string, number> = {
            'sub-nx84912-shark': 18,
            'sub-nx84912-alpha': 26,
            'sub-nx84912-alpha-acs': 26,
            'sub-nx84105-movietop': 13,
          };
          const shouldSyncSeedPrices = !pricesMigrated || !pricesFinalMigrated;
          const nextAccounts = shouldSyncSeedPrices
            ? savedAccounts.map((acc) => ({
                ...acc,
                subscriptions: acc.subscriptions.map((sub) =>
                  seedPriceBySubId[sub.id] !== undefined
                    ? { ...sub, unitPriceUsdt: seedPriceBySubId[sub.id] }
                    : sub
                ),
              }))
            : savedAccounts;
          if (shouldSyncSeedPrices) {
            storeRepository.writeJson(
              STORE_STORAGE_KEYS.clientAccounts,
              nextAccounts
            );
          }
          setClientAccounts(nextAccounts);
        }

        const savedUser = storeRepository.readJson<DemoUser>(
          STORE_STORAGE_KEYS.user
        );
        if (savedUser) {
          setUser(savedUser);
        }

        const savedOrders = storeRepository.readJson<DemoOrder[]>(
          STORE_STORAGE_KEYS.orders
        );
        if (savedOrders) {
          const nextOrders = !pricesMigrated
            ? savedOrders.map((ord) => {
                const seedOrder = INITIAL_DEMO_ORDERS.find(
                  (d) => d.id === ord.id
                );
                if (!seedOrder) return ord;
                const isUntouchedSeedAmount =
                  (ord.id === 'NX-84912' && ord.totalUsdt === 140) ||
                  (ord.id === 'NX-84105' && ord.totalUsdt === 55);
                if (!isUntouchedSeedAmount) return ord;
                return {
                  ...ord,
                  items: seedOrder.items,
                  subtotalUsdt: seedOrder.subtotalUsdt,
                  totalUsdt: seedOrder.totalUsdt,
                };
              })
            : savedOrders;
          if (!pricesMigrated) {
            storeRepository.writeJson(STORE_STORAGE_KEYS.orders, nextOrders);
          }
          setOrders(nextOrders);
        }

        if (!pricesMigrated) {
          storeRepository.writeRaw(
            STORE_STORAGE_KEYS.prices202612Migrated,
            '1'
          );
        }

        if (storeRepository.readRaw(STORE_STORAGE_KEYS.adminAuth) === 'true') {
          setAdminLoggedIn(true);
        }

        const savedPaymentConfig = storeRepository.readJson<
          Partial<PaymentConfig> & { affiliateEnabled?: unknown }
        >(STORE_STORAGE_KEYS.paymentConfig);
        const alreadyMigrated =
          storeRepository.readRaw(STORE_STORAGE_KEYS.brandMaxStreamMigrated) ===
          '1';
        const logoMigrated =
          storeRepository.readRaw(
            STORE_STORAGE_KEYS.logoMaxStream202612Migrated
          ) === '1';
        const paymentRealMigrated =
          storeRepository.readRaw(
            STORE_STORAGE_KEYS.paymentBinanceReal202612Migrated
          ) === '1';
        const telegramMigrated =
          storeRepository.readRaw(
            STORE_STORAGE_KEYS.telegramMaxstram202612Migrated
          ) === '1';
        const taglineMigrated =
          storeRepository.readRaw(
            STORE_STORAGE_KEYS.taglineIptvStore202612Migrated
          ) === '1';
        const showcaseMigrated =
          storeRepository.readRaw(
            STORE_STORAGE_KEYS.showcaseMaxxstram202612Migrated
          ) === '1';
        const brandMaxxstramMigrated =
          storeRepository.readRaw(
            STORE_STORAGE_KEYS.brandMaxxstram202612Migrated
          ) === '1';

        if (savedPaymentConfig) {
          let nextCfg = normalizePaymentConfigPayload(savedPaymentConfig);
          let needsPersist = false;
          if (!alreadyMigrated) {
            const isLegacyName =
              !savedPaymentConfig.siteName ||
              savedPaymentConfig.siteName.trim().toUpperCase() === 'NEXORA';
            const hasNoCustomLogo = !(savedPaymentConfig.siteLogoUrl ?? '').trim();
            const isLegacyBinanceName =
              !savedPaymentConfig.binanceAccountName ||
              savedPaymentConfig.binanceAccountName.trim().toUpperCase() ===
                'NEXORA STORE';
            const isLegacyTg =
              savedPaymentConfig.telegramSupportInput ===
              'https://t.me/nexora_support';

            nextCfg = {
              ...nextCfg,
              siteName: isLegacyName ? 'Maxxstram' : nextCfg.siteName,
              siteTagline:
                isLegacyName &&
                (!savedPaymentConfig.siteTagline ||
                  savedPaymentConfig.siteTagline === 'Digital Store')
                  ? 'IPTV Store'
                  : nextCfg.siteTagline,
              siteLogoUrl: hasNoCustomLogo
                ? DEFAULT_LOGO_URL
                : nextCfg.siteLogoUrl,
              binanceAccountName: isLegacyBinanceName
                ? DEFAULT_PAYMENT_CONFIG.binanceAccountName
                : nextCfg.binanceAccountName,
              telegramSupportInput: isLegacyTg
                ? 'https://t.me/Maxstram'
                : nextCfg.telegramSupportInput,
            };
            needsPersist = true;
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.brandMaxStreamMigrated,
              '1'
            );
          }
          if (!logoMigrated) {
            const currentLogo = (nextCfg.siteLogoUrl ?? '').trim();
            if (
              !currentLogo ||
              currentLogo === '/assets/aistudio/IMG-20261202-WA0000_356f8143.jpg'
            ) {
              nextCfg = {
                ...nextCfg,
                siteLogoUrl: DEFAULT_LOGO_URL,
              };
              needsPersist = true;
            }
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.logoMaxStream202612Migrated,
              '1'
            );
          }
          if (!paymentRealMigrated) {
            const payId = (nextCfg.binancePayId ?? '').trim();
            const accName = (nextCfg.binanceAccountName ?? '').trim();
            const wallet = (nextCfg.trc20Address ?? '').trim();
            const binanceQr = (nextCfg.binanceQrImageUrl ?? '').trim();
            const depositQr = (nextCfg.trc20QrImageUrl ?? '').trim();

            nextCfg = {
              ...nextCfg,
              binancePayId:
                !payId || payId === '482910475'
                  ? DEFAULT_PAYMENT_CONFIG.binancePayId
                  : payId,
              binanceAccountName:
                !accName ||
                accName.toUpperCase() === 'MAXSTREAM STORE' ||
                accName.toUpperCase() === 'NEXORA STORE'
                  ? DEFAULT_PAYMENT_CONFIG.binanceAccountName
                  : accName,
              trc20Address:
                !wallet || wallet === 'TXn9K4pLmQ8wRz2vB7yN5cF1aJ6dE3uH9s'
                  ? DEFAULT_PAYMENT_CONFIG.trc20Address
                  : wallet,
              binanceQrImageUrl:
                binanceQr || DEFAULT_PAYMENT_CONFIG.binanceQrImageUrl,
              trc20QrImageUrl:
                depositQr || DEFAULT_PAYMENT_CONFIG.trc20QrImageUrl,
            };
            needsPersist = true;
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.paymentBinanceReal202612Migrated,
              '1'
            );
          }
          if (!telegramMigrated) {
            const currentTg = (nextCfg.telegramSupportInput ?? '').trim();
            if (
              !currentTg ||
              currentTg === 'https://t.me/maxstream_support' ||
              currentTg === 'https://t.me/nexora_support'
            ) {
              nextCfg = {
                ...nextCfg,
                telegramSupportInput: 'https://t.me/Maxstram',
              };
              needsPersist = true;
            }
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.telegramMaxstram202612Migrated,
              '1'
            );
          }
          if (!taglineMigrated) {
            const currentTagline = (nextCfg.siteTagline ?? '').trim();
            if (
              !currentTagline ||
              currentTagline === 'IPTV & Digital Store' ||
              currentTagline === 'Digital Store'
            ) {
              nextCfg = {
                ...nextCfg,
                siteTagline: 'IPTV Store',
              };
              needsPersist = true;
            }
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.taglineIptvStore202612Migrated,
              '1'
            );
          }
          if (!showcaseMigrated) {
            const currentHero = (nextCfg.heroShowcaseImageUrl ?? '').trim();
            if (
              currentHero === '/assets/aistudio/IMG-20261203-WA0002_2d1a6b96.jpg'
            ) {
              nextCfg = {
                ...nextCfg,
                heroShowcaseImageUrl: '',
              };
              needsPersist = true;
            }
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.showcaseMaxxstram202612Migrated,
              '1'
            );
          }
          if (!brandMaxxstramMigrated) {
            const currentName = (nextCfg.siteName ?? '').trim();
            const currentLogo = (nextCfg.siteLogoUrl ?? '').trim();
            if (
              !currentName ||
              currentName.toLowerCase() === 'maxstream' ||
              currentName.toLowerCase() === 'nexora'
            ) {
              nextCfg = {
                ...nextCfg,
                siteName: 'Maxxstram',
              };
              needsPersist = true;
            }
            if (
              !currentLogo ||
              currentLogo === '/assets/aistudio/IMG-20261203-WA0005_2__9dd2cc42.jpg' ||
              currentLogo === '/assets/aistudio/IMG-20261202-WA0000_356f8143.jpg'
            ) {
              nextCfg = {
                ...nextCfg,
                siteLogoUrl: DEFAULT_LOGO_URL,
              };
              needsPersist = true;
            }
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.brandMaxxstram202612Migrated,
              '1'
            );
          }
          if (needsPersist) {
            storeRepository.writeJson(STORE_STORAGE_KEYS.paymentConfig, nextCfg);
          }
          setPaymentConfig(nextCfg);
        } else {
          if (!alreadyMigrated) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.brandMaxStreamMigrated,
              '1'
            );
          }
          if (!logoMigrated) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.logoMaxStream202612Migrated,
              '1'
            );
          }
          if (!paymentRealMigrated) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.paymentBinanceReal202612Migrated,
              '1'
            );
          }
          if (!telegramMigrated) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.telegramMaxstram202612Migrated,
              '1'
            );
          }
          if (!taglineMigrated) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.taglineIptvStore202612Migrated,
              '1'
            );
          }
          if (!showcaseMigrated) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.showcaseMaxxstram202612Migrated,
              '1'
            );
          }
          if (!brandMaxxstramMigrated) {
            storeRepository.writeRaw(
              STORE_STORAGE_KEYS.brandMaxxstram202612Migrated,
              '1'
            );
          }
        }

        const savedSupportMessages = storeRepository.readJson<
          SupportContactMessage[]
        >(STORE_STORAGE_KEYS.supportMessages);
        if (savedSupportMessages) {
          setSupportMessages(savedSupportMessages);
        }

        const savedComplaints = storeRepository.readJson<ClientComplaint[]>(
          STORE_STORAGE_KEYS.complaints
        );
        if (savedComplaints) {
          setComplaints(savedComplaints);
        }

        const savedChatbotThreads = storeRepository.readJson<ChatbotThread[]>(
          STORE_STORAGE_KEYS.chatbotThreads
        );
        if (savedChatbotThreads) {
          setChatbotThreads(savedChatbotThreads);
        }

        let sessionId =
          storeRepository.readRaw(STORE_STORAGE_KEYS.chatbotSessionId) || '';
        if (!sessionId) {
          sessionId = `CHAT-${Date.now().toString(36).toUpperCase()}-${Math.random()
            .toString(36)
            .slice(2, 6)
            .toUpperCase()}`;
          storeRepository.writeRaw(
            STORE_STORAGE_KEYS.chatbotSessionId,
            sessionId
          );
        }
        setVisitorThreadId(sessionId);

        storeRepository.purgeKeys(LEGACY_AFFILIATE_KEYS);
      } catch {
        // Ignore storage errors
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Full cross-tab real-time synchronization between Admin and Storefront tabs
  useEffect(() => {
    return storeRepository.subscribeExternalChanges((key, rawNewValue) => {
      if (!rawNewValue) {
        if (key === STORE_STORAGE_KEYS.user) setUser(null);
        if (key === STORE_STORAGE_KEYS.adminAuth) setAdminLoggedIn(false);
        return;
      }
      try {
        switch (key) {
          case STORE_STORAGE_KEYS.products: {
            setProducts(normalizeProductsList(JSON.parse(rawNewValue) as Product[]));
            break;
          }
          case STORE_STORAGE_KEYS.orders: {
            setOrders(JSON.parse(rawNewValue) as DemoOrder[]);
            break;
          }
          case STORE_STORAGE_KEYS.clientAccounts: {
            setClientAccounts(JSON.parse(rawNewValue) as ClientAccount[]);
            break;
          }
          case STORE_STORAGE_KEYS.complaints: {
            setComplaints(JSON.parse(rawNewValue) as ClientComplaint[]);
            break;
          }
          case STORE_STORAGE_KEYS.supportMessages: {
            setSupportMessages(
              JSON.parse(rawNewValue) as SupportContactMessage[]
            );
            break;
          }
          case STORE_STORAGE_KEYS.chatbotThreads: {
            setChatbotThreads(JSON.parse(rawNewValue) as ChatbotThread[]);
            break;
          }
          case STORE_STORAGE_KEYS.paymentConfig: {
            setPaymentConfig(
              normalizePaymentConfigPayload(
                JSON.parse(rawNewValue) as Partial<PaymentConfig>
              )
            );
            break;
          }
          case STORE_STORAGE_KEYS.cart: {
            setCart(JSON.parse(rawNewValue) as CartItem[]);
            break;
          }
          case STORE_STORAGE_KEYS.user: {
            setUser(JSON.parse(rawNewValue) as DemoUser);
            break;
          }
          case STORE_STORAGE_KEYS.adminAuth: {
            setAdminLoggedIn(rawNewValue === 'true');
            break;
          }
          default:
            break;
        }
      } catch {
        // Ignore cross-tab parse errors
      }
    });
  }, []);

  const hydratedWriteReadyRef = React.useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    const id = window.requestAnimationFrame(() => {
      hydratedWriteReadyRef.current = true;
    });
    return () => window.cancelAnimationFrame(id);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    storeRepository.writeJson(STORE_STORAGE_KEYS.cart, cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    storeRepository.writeJson(
      STORE_STORAGE_KEYS.clientAccounts,
      clientAccounts
    );
  }, [clientAccounts, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    if (user) {
      storeRepository.writeJson(STORE_STORAGE_KEYS.user, user);
    } else {
      storeRepository.remove(STORE_STORAGE_KEYS.user);
    }
  }, [user, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    storeRepository.writeJson(STORE_STORAGE_KEYS.orders, orders);
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    storeRepository.writeJson(STORE_STORAGE_KEYS.products, products);
  }, [products, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    if (adminLoggedIn) {
      storeRepository.writeRaw(STORE_STORAGE_KEYS.adminAuth, 'true');
    } else {
      storeRepository.remove(STORE_STORAGE_KEYS.adminAuth);
    }
  }, [adminLoggedIn, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    storeRepository.writeJson(STORE_STORAGE_KEYS.paymentConfig, paymentConfig);
  }, [paymentConfig, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    storeRepository.writeJson(
      STORE_STORAGE_KEYS.supportMessages,
      supportMessages
    );
  }, [supportMessages, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    storeRepository.writeJson(STORE_STORAGE_KEYS.complaints, complaints);
  }, [complaints, hydrated]);

  useEffect(() => {
    if (!hydrated || !hydratedWriteReadyRef.current) return;
    storeRepository.writeJson(
      STORE_STORAGE_KEYS.chatbotThreads,
      chatbotThreads
    );
  }, [chatbotThreads, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const addToCart = (
    product: Product,
    durationId?: string,
    accountTypeId?: string,
    quantity = 1
  ) => {
    const dur = resolveDurationOption(
      product,
      durationId ?? product.durations[0]?.id ?? '1m'
    );
    const acc =
      product.accountTypes.find((a) => a.id === accountTypeId) ??
      product.accountTypes[0];

    const unitPriceUsdt = dur.priceUsdt + acc.priceDelta;
    const key = `${product.id}__${dur.id}__${acc.id}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          durationId: dur.id,
          durationLabel: dur.label,
          accountTypeId: acc.id,
          accountTypeLabel: acc.label,
          unitPriceUsdt,
          quantity,
        },
      ];
    });

    showToast(
      t('{name} ({duration}) added to cart', {
        name: product.name,
        duration: tStatus(dur.label),
      })
    );
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(key);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  };

  const updateCartItemDuration = (
    key: string,
    newDurationIdOrMonths: string | number
  ) => {
    const targetItem = cart.find((item) => item.key === key);
    if (!targetItem) return;
    const product = products.find((p) => p.id === targetItem.productId);
    if (!product) return;

    const dur = resolveDurationOption(product, newDurationIdOrMonths);
    const acc =
      product.accountTypes.find((a) => a.id === targetItem.accountTypeId) ??
      product.accountTypes[0];
    const unitPriceUsdt = dur.priceUsdt + acc.priceDelta;
    const newKey = `${product.id}__${dur.id}__${acc.id}`;

    if (newKey === key) return;

    setCart((prev) => {
      const existingTarget = prev.find((item) => item.key === newKey);
      if (existingTarget) {
        return prev
          .filter((item) => item.key !== key)
          .map((item) =>
            item.key === newKey
              ? { ...item, quantity: item.quantity + targetItem.quantity }
              : item
          );
      }
      return prev.map((item) =>
        item.key === key
          ? {
              ...item,
              key: newKey,
              durationId: dur.id,
              durationLabel: dur.label,
              unitPriceUsdt,
            }
          : item
      );
    });

    showToast(`${product.name}: ${tStatus(dur.label)}`);
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
    setDiscountRate(0);
  };

  const applyPromoCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setPromoCode('');
      setDiscountRate(0);
      return { ok: false, message: t('Please enter a promo code.') };
    }
    const rules = paymentConfig.promoCodes ?? DEFAULT_PROMO_CODES;
    const matched = rules.find(
      (r) => r.active && r.code.trim().toUpperCase() === clean
    );
    if (matched) {
      setPromoCode(matched.code.trim().toUpperCase());
      setDiscountRate(matched.discountPercent / 100);
      if (matched.discountPercent === 10) {
        return { ok: true, message: t('Code applied: -10% off your order!') };
      }
      if (matched.discountPercent === 5) {
        return { ok: true, message: t('Code applied: -5% off your order!') };
      }
      return {
        ok: true,
        message: `${matched.code}: -${matched.discountPercent}%`,
      };
    }
    return {
      ok: false,
      message: t('Invalid promo code.'),
    };
  };

  const loginClient = (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const account = clientAccounts.find(
      (acc) => acc.email.trim().toLowerCase() === cleanEmail
    );
    if (!account) {
      return {
        ok: false,
        message: t(
          'No account found for this email. An account is created only after purchasing and paying for a subscription.'
        ),
      };
    }
    if (account.password !== password) {
      return {
        ok: false,
        message: t('Incorrect password.'),
      };
    }
    setUser({
      name: account.name,
      email: account.email,
      telegram: account.telegram,
      preferredNetwork: account.preferredNetwork,
    });
    const brand = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
    showToast(
      t('Welcome to NEXORA, {name}', { name: account.name }).replace(
        /\bNEXORA\b/gi,
        brand
      )
    );
    return { ok: true, message: t('Login successful') };
  };

  const logoutUser = () => {
    setUser(null);
    showToast(t('You have been signed out'));
  };

  const updateUserProfile = (updates: Partial<DemoUser>) => {
    if (!user) return;
    const cleanEmail = user.email.trim().toLowerCase();
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
    setClientAccounts((prev) =>
      prev.map((acc) =>
        acc.email.trim().toLowerCase() === cleanEmail
          ? {
              ...acc,
              name: updates.name ?? acc.name,
              telegram: updates.telegram ?? acc.telegram,
              preferredNetwork:
                updates.preferredNetwork ?? acc.preferredNetwork,
            }
          : acc
      )
    );
    showToast(t('Account settings saved'));
  };

  const addOrder = (order: DemoOrder) => {
    setOrders((prev) => [order, ...prev]);
  };

  const getOrderById = (id: string) => {
    return orders.find((o) => o.id === id);
  };

  const submitOrderProof = (
    orderId: string,
    proofImageUrl: string,
    proofFileName: string,
    txReference?: string
  ) => {
    const time = nowTime();
    const targetOrder = orders.find((o) => o.id === orderId);

    const brand = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const firstName =
          order.customerName?.split(' ')[0] ?? 'Client';
        const alreadyWelcomed = (order.chatMessages ?? []).some(
          (m) => m.sender === 'owner'
        );

        const nextMessages: OrderChatMessage[] = alreadyWelcomed
          ? [
              {
                id: `sys-${Date.now()}`,
                sender: 'system',
                text: t(
                  'Payment proof updated ({file}). Verification in progress.',
                  { file: proofFileName }
                ),
                timestamp: time,
                attachmentUrl: proofImageUrl,
              },
            ]
          : [
              {
                id: `sys-${Date.now()}`,
                sender: 'system',
                text: t(
                  'Payment proof received ({file}). Verification in progress (24h max).',
                  { file: proofFileName }
                ),
                timestamp: time,
                attachmentUrl: proofImageUrl,
              },
              {
                id: `own-${Date.now() + 1}`,
                sender: 'owner',
                text: t(
                  'Hello {name}! We received your payment screenshot for order #{id} ({summary}). We are verifying your Binance transfer now (this takes a maximum of 24 hours without exceeding 24h), and your NEXORA Client Area has been created. Once verified, you will find your activation guide, your subscription code/credentials, and direct live chat with the administrator inside your Client Area.',
                  {
                    name: firstName,
                    id: order.id,
                    summary: order.itemsSummary,
                  }
                ).replace(/\bNEXORA\b/gi, brand),
                timestamp: time,
              },
            ];

        return {
          ...order,
          txReference: txReference || order.txReference,
          proofImageUrl,
          proofFileName,
          status: 'Vérification en cours',
          chatUnlocked: true,
          unreadForAdmin: true,
          chatMessages: [
            ...(order.chatMessages ?? []),
            ...nextMessages,
          ],
        };
      })
    );

    let loggedInNow = Boolean(user);

    if (targetOrder?.customerEmail) {
      const cleanEmail = targetOrder.customerEmail.trim().toLowerCase();
      const displayName = targetOrder.customerName?.trim() || `Client ${brand}`;
      const nowIso = new Date().toISOString();
      const oneYearLaterIso = new Date(
        Date.now() + 365 * 24 * 60 * 60 * 1000
      ).toISOString();

      const pendingSubs: ClientSubscription[] = targetOrder.renewSubscriptionId
        ? []
        : (targetOrder.items ?? []).map((item, idx) => ({
            id: `sub-${targetOrder.id}-${idx}-${Date.now().toString(36)}`,
            orderId: targetOrder.id,
            productId: item.productId,
            productName: item.name,
            brand: item.brand,
            durationLabel: item.durationLabel,
            accountTypeLabel: item.accountTypeLabel,
            unitPriceUsdt: item.unitPriceUsdt * item.quantity,
            purchasedAt: nowIso,
            expiresAt: oneYearLaterIso,
            status: 'En attente de validation',
          }));

      const existingAcc = clientAccounts.find(
        (acc) => acc.email.trim().toLowerCase() === cleanEmail
      );

      setClientAccounts((prev) => {
        const existing = prev.find(
          (acc) => acc.email.trim().toLowerCase() === cleanEmail
        );
        if (existing) {
          const alreadyHasOrderSubs = existing.subscriptions.some(
            (s) => s.orderId === targetOrder.id
          );
          return prev.map((acc) =>
            acc.email.trim().toLowerCase() === cleanEmail
              ? {
                  ...acc,
                  name: acc.name || displayName,
                  telegram: acc.telegram || targetOrder.customerContact || '',
                  password: acc.password || targetOrder.customerPassword || 'nexora123',
                  subscriptions: alreadyHasOrderSubs
                    ? acc.subscriptions
                    : [...pendingSubs, ...acc.subscriptions],
                }
              : acc
          );
        }
        const newAccount: ClientAccount = {
          email: targetOrder.customerEmail!.trim(),
          name: displayName,
          password: targetOrder.customerPassword || 'nexora123',
          telegram: targetOrder.customerContact || '',
          preferredNetwork: targetOrder.paymentMethod.includes('BEP20')
            ? 'BEP20'
            : targetOrder.paymentMethod.includes('TRC20')
              ? 'TRC20'
              : 'Binance Pay',
          createdAt: nowIso,
          subscriptions: pendingSubs,
        };
        return [newAccount, ...prev];
      });

      const canAutoSignIn =
        !existingAcc ||
        (user && user.email.trim().toLowerCase() === cleanEmail) ||
        (targetOrder.customerPassword !== undefined &&
          existingAcc.password === targetOrder.customerPassword);

      if (canAutoSignIn) {
        setUser({
          name: existingAcc?.name || displayName,
          email: targetOrder.customerEmail.trim(),
          telegram: existingAcc?.telegram || targetOrder.customerContact || '',
          preferredNetwork:
            existingAcc?.preferredNetwork ??
            (targetOrder.paymentMethod.includes('BEP20')
              ? 'BEP20'
              : targetOrder.paymentMethod.includes('TRC20')
                ? 'TRC20'
                : 'Binance Pay'),
        });
        loggedInNow = true;
      }
    }

    if (targetOrder?.proofImageUrl) {
      showToast(t('Proof updated & sent to Admin'));
    } else if (!loggedInNow) {
      showToast(
        t('Existing account detected — sign in with your password to view your chat.')
      );
    } else {
      showToast(t('Proof received — Client Area unlocked'));
    }
  };

  const sendOrderChatMessage = (
    orderId: string,
    text: string,
    sender: 'client' | 'owner' | 'system' = 'client'
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const msg: OrderChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender,
      text: trimmed,
      timestamp: nowTime(),
    };
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              chatUnlocked: true,
              unreadForAdmin:
                sender === 'client'
                  ? true
                  : sender === 'owner'
                    ? false
                    : order.unreadForAdmin,
              chatMessages: [...(order.chatMessages ?? []), msg],
            }
          : order
      )
    );
  };

  const markOrderChatReadByAdmin = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId && order.unreadForAdmin
          ? { ...order, unreadForAdmin: false }
          : order
      )
    );
  };

  const markOrderActivated = (
    orderId: string,
    delivery?: {
      login?: string;
      secret?: string;
      guideText?: string;
    }
  ) => {
    const time = nowTime();
    const targetOrder = orders.find((o) => o.id === orderId);
    if (
      !targetOrder ||
      targetOrder.status === 'Compte activé' ||
      targetOrder.status === 'Livré'
    ) {
      return;
    }
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const oneYearMs = 365 * 24 * 60 * 60 * 1000;

    const orderItems = targetOrder?.items ?? [];
    const customLogin = delivery?.login?.trim() || undefined;
    const customSecret = delivery?.secret?.trim() || undefined;
    const customGuide = delivery?.guideText?.trim() || undefined;

    const guides: OrderActivationGuide[] = orderItems.map((item) => {
      return {
        productName: item.name,
        durationLabel: item.durationLabel,
        accountTypeLabel: item.accountTypeLabel,
        guideText:
          customGuide ||
          `1. Ouvrez l'application ou le lecteur compatible avec ${item.name}.\n2. Saisissez votre code ou vos identifiants affichés dans votre Espace Client.\n3. Votre formule (${item.accountTypeLabel}) est active pour 12 Mois complets.`,
        deliveredLogin: customLogin,
        deliveredSecret: customSecret,
      };
    });

    const brand = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;

        const activationMsg: OrderChatMessage = {
          id: `act-${Date.now()}`,
          sender: 'owner',
          text: t(
            'Payment verified and confirmed by NEXORA administrator! Your subscription is now active in your Client Area (12 Months). Your code and activation guide are available in My Subscriptions:'
          ).replace(/\bNEXORA\b/gi, brand),
          timestamp: time,
          guides: guides.length > 0 ? guides : undefined,
        };
        return {
          ...order,
          status: 'Compte activé',
          chatUnlocked: true,
          unreadForAdmin: false,
          deliveryNote: `Compte activé (12 Mois) — Code & Guide livrés à ${order.customerEmail ?? 'client'}`,
          chatMessages: [...(order.chatMessages ?? []), activationMsg],
        };
      })
    );

    if (targetOrder?.customerEmail) {
      const cleanEmail = targetOrder.customerEmail.trim().toLowerCase();
      setClientAccounts((prev) => {
        const existing = prev.find(
          (acc) => acc.email.trim().toLowerCase() === cleanEmail
        );

        if (existing) {
          return prev.map((acc) => {
            if (acc.email.trim().toLowerCase() !== cleanEmail) return acc;

            if (targetOrder.renewSubscriptionId) {
              const updatedSubs = acc.subscriptions.map((sub) => {
                if (sub.id !== targetOrder.renewSubscriptionId) return sub;
                const currentExpiryMs = new Date(sub.expiresAt).getTime();
                const baseMs = Number.isFinite(currentExpiryMs)
                  ? Math.max(nowMs, currentExpiryMs)
                  : nowMs;
                return {
                  ...sub,
                  status: 'Actif' as const,
                  lastRenewedAt: nowIso,
                  expiresAt: new Date(baseMs + oneYearMs).toISOString(),
                  deliveredLogin: customLogin ?? sub.deliveredLogin,
                  deliveredSecret: customSecret ?? sub.deliveredSecret,
                  activationGuide: customGuide ?? sub.activationGuide,
                };
              });
              return { ...acc, subscriptions: updatedSubs };
            }

            const existingForOrder = acc.subscriptions.filter(
              (s) => s.orderId === targetOrder.id
            );
            if (existingForOrder.length > 0) {
              return {
                ...acc,
                subscriptions: acc.subscriptions.map((sub) => {
                  if (sub.orderId !== targetOrder.id) return sub;
                  const matchedGuide = guides.find(
                    (g) => g.productName === sub.productName
                  );
                  return {
                    ...sub,
                    status: 'Actif' as const,
                    activatedAt: nowIso,
                    expiresAt: new Date(nowMs + oneYearMs).toISOString(),
                    deliveredLogin:
                      matchedGuide?.deliveredLogin ?? sub.deliveredLogin,
                    deliveredSecret:
                      matchedGuide?.deliveredSecret ?? sub.deliveredSecret,
                    activationGuide:
                      matchedGuide?.guideText ?? sub.activationGuide,
                  };
                }),
              };
            }

            const createdSubs: ClientSubscription[] = orderItems.map(
              (item, idx) => {
                const matchedGuide = guides[idx];
                return {
                  id: `sub-${targetOrder.id}-${idx}-${nowMs.toString(36)}`,
                  orderId: targetOrder.id,
                  productId: item.productId,
                  productName: item.name,
                  brand: item.brand,
                  durationLabel: item.durationLabel,
                  accountTypeLabel: item.accountTypeLabel,
                  unitPriceUsdt: item.unitPriceUsdt * item.quantity,
                  purchasedAt: nowIso,
                  activatedAt: nowIso,
                  expiresAt: new Date(nowMs + oneYearMs).toISOString(),
                  status: 'Actif',
                  deliveredLogin: matchedGuide?.deliveredLogin,
                  deliveredSecret: matchedGuide?.deliveredSecret,
                  activationGuide: matchedGuide?.guideText,
                };
              }
            );
            return {
              ...acc,
              subscriptions: [...createdSubs, ...acc.subscriptions],
            };
          });
        }

        const newSubs: ClientSubscription[] = orderItems.map((item, idx) => {
          const matchedGuide = guides[idx];
          return {
            id: `sub-${targetOrder.id}-${idx}-${nowMs.toString(36)}`,
            orderId: targetOrder.id,
            productId: item.productId,
            productName: item.name,
            brand: item.brand,
            durationLabel: item.durationLabel,
            accountTypeLabel: item.accountTypeLabel,
            unitPriceUsdt: item.unitPriceUsdt * item.quantity,
            purchasedAt: nowIso,
            activatedAt: nowIso,
            expiresAt: new Date(nowMs + oneYearMs).toISOString(),
            status: 'Actif',
            deliveredLogin: matchedGuide?.deliveredLogin,
            deliveredSecret: matchedGuide?.deliveredSecret,
            activationGuide: matchedGuide?.guideText,
          };
        });

        return [
          {
            email: targetOrder.customerEmail!.trim(),
            name: targetOrder.customerName?.trim() || `Client ${brand}`,
            password: targetOrder.customerPassword || 'nexora123',
            telegram: targetOrder.customerContact || '',
            preferredNetwork: targetOrder.paymentMethod.includes('BEP20')
              ? 'BEP20'
              : targetOrder.paymentMethod.includes('TRC20')
                ? 'TRC20'
                : 'Binance Pay',
            createdAt: nowIso,
            subscriptions: newSubs,
          },
          ...prev,
        ];
      });
    }

    showToast(t('Payment validated — Account activated (12 Months) and guides sent!'));
  };

  const updateClientSubscriptionDelivery = (
    clientEmail: string,
    subscriptionId: string,
    delivery: {
      deliveredLogin?: string;
      deliveredSecret?: string;
      activationGuide?: string;
    }
  ) => {
    const cleanEmail = clientEmail.trim().toLowerCase();
    setClientAccounts((prev) =>
      prev.map((acc) => {
        if (acc.email.trim().toLowerCase() !== cleanEmail) return acc;
        return {
          ...acc,
          subscriptions: acc.subscriptions.map((sub) =>
            sub.id === subscriptionId
              ? {
                  ...sub,
                  deliveredLogin:
                    delivery.deliveredLogin !== undefined
                      ? delivery.deliveredLogin.trim() || undefined
                      : sub.deliveredLogin,
                  deliveredSecret:
                    delivery.deliveredSecret !== undefined
                      ? delivery.deliveredSecret.trim() || undefined
                      : sub.deliveredSecret,
                  activationGuide:
                    delivery.activationGuide !== undefined
                      ? delivery.activationGuide.trim() || undefined
                      : sub.activationGuide,
                }
              : sub
          ),
        };
      })
    );
    showToast('Code, identifiants et guide mis à jour dans l’Espace Client');
  };

  const getProductByIdFromStore = (id: string) =>
    products.find((p) => p.id === id);

  const loginAdmin = (id: string, password: string) => {
    if (id.trim() === 'Amink' && password.trim() === '51500') {
      setAdminLoggedIn(true);
      showToast('Session Administrateur ouverte');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setAdminLoggedIn(false);
    showToast('Session Administrateur fermée');
  };

  const addProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
    showToast(`Abonnement « ${product.name} » ajouté à la plateforme`);
  };

  const updateProduct = (productId: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updates } : p))
    );
    showToast('Abonnement mis à jour');
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Abonnement supprimé du catalogue');
  };

  const addAccountStockToProduct = (
    productId: string,
    account: AdminAccountStockItem
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              stockAccounts: [account, ...(p.stockAccounts ?? [])],
            }
          : p
      )
    );
    showToast('Compte enregistré');
  };

  const removeAccountStockFromProduct = (
    productId: string,
    accountId: string
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          stockAccounts: (p.stockAccounts ?? []).filter(
            (a) => a.id !== accountId
          ),
        };
      })
    );
    showToast('Compte retiré');
  };

  const updatePaymentConfig = (updates: Partial<PaymentConfig>) => {
    setPaymentConfig((prev) => ({
      ...prev,
      ...updates,
    }));
    showToast('Configuration enregistrée');
  };

  useEffect(() => {
    if (!hydrated || typeof document === 'undefined') return;
    const brand = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
    if (
      brand !== DEFAULT_PAYMENT_CONFIG.siteName &&
      document.title.includes(DEFAULT_PAYMENT_CONFIG.siteName)
    ) {
      document.title = document.title.replace(
        new RegExp(DEFAULT_PAYMENT_CONFIG.siteName, 'g'),
        brand
      );
    }

    const logo = (paymentConfig.siteLogoUrl || '').trim();
    const existing = document.querySelector<HTMLLinkElement>('link[data-dynamic-brand-icon="true"]');
    if (logo) {
      if (existing) {
        existing.href = logo;
      } else {
        const link = document.createElement('link');
        link.rel = 'icon';
        link.href = logo;
        link.setAttribute('data-dynamic-brand-icon', 'true');
        document.head.appendChild(link);
      }
    } else if (existing) {
      existing.remove();
    }
  }, [hydrated, paymentConfig.siteName, paymentConfig.siteLogoUrl]);

  const resetPaymentConfig = () => {
    setPaymentConfig(DEFAULT_PAYMENT_CONFIG);
    showToast('Configuration réinitialisée');
  };

  const addSupportMessage = (msg: {
    name: string;
    email: string;
    message: string;
  }) => {
    const newMsg: SupportContactMessage = {
      id: `sup-${Date.now()}`,
      name: msg.name.trim(),
      email: msg.email.trim(),
      message: msg.message.trim(),
      createdAt: `${new Date().toISOString().slice(0, 10)} ${nowTime()}`,
      status: 'Nouveau',
    };
    setSupportMessages((prev) => [newMsg, ...prev]);
    const brand = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
    showToast(t('Message sent to NEXORA support').replace(/\bNEXORA\b/gi, brand));
  };

  const markSupportMessageRead = (id: string) => {
    setSupportMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: 'Traité' } : m))
    );
  };

  const deleteSupportMessage = (id: string) => {
    setSupportMessages((prev) => prev.filter((m) => m.id !== id));
    showToast('Message supprimé');
  };

  const addComplaint = (input: {
    subscriptionId: string;
    orderId: string;
    productName: string;
    category: ComplaintCategory;
    subject: string;
    message: string;
  }) => {
    if (!user) {
      return { ok: false, message: t('Please sign in.') };
    }
    const cleanSubject = input.subject.trim();
    const cleanMessage = input.message.trim();
    if (!cleanSubject || !cleanMessage) {
      return {
        ok: false,
        message: t('Please specify a subject and describe your issue.'),
      };
    }

    const newComplaint: ClientComplaint = {
      id: `REC-${Date.now().toString(36).toUpperCase()}`,
      clientEmail: user.email,
      clientName: user.name,
      subscriptionId: input.subscriptionId,
      orderId: input.orderId,
      productName: input.productName,
      category: input.category,
      subject: cleanSubject,
      message: cleanMessage,
      createdAt: `${new Date().toISOString().slice(0, 10)} ${nowTime()}`,
      status: 'Nouveau',
    };
    setComplaints((prev) => [newComplaint, ...prev]);
    showToast(t('Complaint automatically sent to the administrator'));
    return { ok: true, message: t('Complaint forwarded to the administrator') };
  };

  const replyToComplaint = (
    complaintId: string,
    replyText: string,
    status: ComplaintStatus = 'Résolu'
  ) => {
    const cleanReply = replyText.trim();
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              adminReply: cleanReply || c.adminReply,
              repliedAt: `${new Date().toISOString().slice(0, 10)} ${nowTime()}`,
              status,
            }
          : c
      )
    );
    showToast('Réponse envoyée au client');
  };

  const updateComplaintStatus = (
    complaintId: string,
    status: ComplaintStatus
  ) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === complaintId ? { ...c, status } : c))
    );
    showToast(`Réclamation marquée : ${status}`);
  };

  const deleteComplaint = (complaintId: string) => {
    setComplaints((prev) => prev.filter((c) => c.id !== complaintId));
    showToast('Réclamation supprimée');
  };

  const sendVisitorChatMessage = (
    text: string,
    visitorName?: string,
    visitorContact?: string
  ) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const threadId =
      visitorThreadId ||
      `CHAT-${Date.now().toString(36).toUpperCase()}`;
    if (!visitorThreadId) {
      setVisitorThreadId(threadId);
      storeRepository.writeRaw(STORE_STORAGE_KEYS.chatbotSessionId, threadId);
    }

    const nowStamp = `${new Date().toISOString().slice(0, 10)} ${nowTime()}`;
    const msg: ChatbotMessage = {
      id: `cmsg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'visitor',
      text: cleanText,
      timestamp: nowTime(),
    };

    const resolvedName =
      visitorName?.trim() || user?.name?.trim() || t('Visitor');
    const resolvedContact =
      visitorContact?.trim() || user?.email?.trim() || '';

    setChatbotThreads((prev) => {
      const existing = prev.find((th) => th.id === threadId);
      if (existing) {
        const updated: ChatbotThread = {
          ...existing,
          visitorName:
            visitorName?.trim() || existing.visitorName || resolvedName,
          visitorContact:
            visitorContact?.trim() || existing.visitorContact || resolvedContact,
          status: 'Nouveau',
          updatedAt: nowStamp,
          unreadForAdmin: true,
          unreadForVisitor: false,
          messages: [...existing.messages, msg],
        };
        return [updated, ...prev.filter((th) => th.id !== threadId)];
      }
      const newThread: ChatbotThread = {
        id: threadId,
        visitorName: resolvedName,
        visitorContact: resolvedContact || undefined,
        status: 'Nouveau',
        createdAt: nowStamp,
        updatedAt: nowStamp,
        unreadForAdmin: true,
        unreadForVisitor: false,
        messages: [msg],
      };
      return [newThread, ...prev];
    });
  };

  const markVisitorChatReadByVisitor = () => {
    if (!visitorThreadId) return;
    setChatbotThreads((prev) =>
      prev.map((th) =>
        th.id === visitorThreadId && th.unreadForVisitor
          ? { ...th, unreadForVisitor: false }
          : th
      )
    );
  };

  const replyToChatbotThread = (threadId: string, text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const nowStamp = `${new Date().toISOString().slice(0, 10)} ${nowTime()}`;
    const replyMsg: ChatbotMessage = {
      id: `cmsg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'admin',
      text: cleanText,
      timestamp: nowTime(),
    };
    setChatbotThreads((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? {
              ...th,
              status: 'Répondu',
              updatedAt: nowStamp,
              unreadForAdmin: false,
              unreadForVisitor: true,
              messages: [...th.messages, replyMsg],
            }
          : th
      )
    );
    showToast('Réponse envoyée au visiteur dans le chatbot');
  };

  const markChatbotThreadStatus = (
    threadId: string,
    status: ChatbotThreadStatus
  ) => {
    setChatbotThreads((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? {
              ...th,
              status,
              unreadForAdmin: status === 'Nouveau' ? th.unreadForAdmin : false,
            }
          : th
      )
    );
    showToast(`Conversation marquée : ${status}`);
  };

  const deleteChatbotThread = (threadId: string) => {
    setChatbotThreads((prev) => prev.filter((th) => th.id !== threadId));
    showToast('Conversation supprimée');
  };

  const currentVisitorThread = useMemo(
    () => chatbotThreads.find((th) => th.id === visitorThreadId) ?? null,
    [chatbotThreads, visitorThreadId]
  );

  const currentClientAccount = useMemo(() => {
    if (!user) return null;
    const cleanEmail = user.email.trim().toLowerCase();
    return (
      clientAccounts.find(
        (acc) => acc.email.trim().toLowerCase() === cleanEmail
      ) ?? null
    );
  }, [user, clientAccounts]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPriceUsdt * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(
    () => Number((cartSubtotal * discountRate).toFixed(2)),
    [cartSubtotal, discountRate]
  );

  const cartTotal = useMemo(
    () => Number(Math.max(0, cartSubtotal - discountAmount).toFixed(2)),
    [cartSubtotal, discountAmount]
  );

  return (
    <StoreContext.Provider
      value={{
        isHydrated: hydrated,
        cart,
        cartCount,
        cartSubtotal,
        promoCode,
        discountRate,
        discountAmount,
        cartTotal,
        applyPromoCode,
        addToCart,
        updateQuantity,
        updateCartItemDuration,
        removeFromCart,
        clearCart,
        isSearchOpen,
        setIsSearchOpen,
        toastMessage,
        showToast,
        user,
        currentClientAccount,
        clientAccounts,
        loginClient,
        logoutUser,
        updateUserProfile,
        orders,
        addOrder,
        getOrderById,
        submitOrderProof,
        sendOrderChatMessage,
        markOrderChatReadByAdmin,
        markOrderActivated,
        updateClientSubscriptionDelivery,
        products,
        getProductById: getProductByIdFromStore,
        adminLoggedIn,
        loginAdmin,
        logoutAdmin,
        addProduct,
        updateProduct,
        deleteProduct,
        addAccountStockToProduct,
        removeAccountStockFromProduct,
        paymentConfig,
        updatePaymentConfig,
        resetPaymentConfig,
        supportMessages,
        addSupportMessage,
        markSupportMessageRead,
        deleteSupportMessage,
        complaints,
        addComplaint,
        replyToComplaint,
        updateComplaintStatus,
        deleteComplaint,
        chatbotThreads,
        visitorThreadId,
        currentVisitorThread,
        sendVisitorChatMessage,
        markVisitorChatReadByVisitor,
        replyToChatbotThread,
        markChatbotThreadStatus,
        deleteChatbotThread,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

