'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { ChatbotFaqItem } from '@/lib/chatbot-matcher';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  FileCheck2,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  MessageSquareWarning,
  PackagePlus,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Wallet,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  AdminAccountStockItem,
  BrandKey,
  buildStandardDurations,
  CATEGORIES,
  ChatbotThread,
  ChatbotThreadStatus,
  ClientAccount,
  ClientComplaint,
  ComplaintStatus,
  DemoOrder,
  normalizeTelegramHref,
  Product,
  ProductCategory,
} from '@/lib/data';
import {
  BinanceQrCode,
  BrandArtwork,
  NexoraMark,
} from '@/components/brand-artwork';
import {
  DEFAULT_PROMO_CODES,
  PaymentConfig,
  PromoCodeRule,
  SupportContactMessage,
  useStore,
} from '@/context/store-context';

type AdminModule =
  | 'client-proofs-chat'
  | 'overview'
  | 'add-subscription'
  | 'stock-accounts'
  | 'orders'
  | 'active-accounts'
  | 'complaints'
  | 'chatbot'
  | 'images'
  | 'settings';

type AccentColor = 'purple' | 'blue' | 'emerald' | 'amber' | 'rose' | 'cyan';

const ACCENT_OPTIONS: { id: AccentColor; label: string; dot: string }[] = [
  { id: 'purple', label: 'Violet Néon', dot: 'bg-[#8B5CF6]' },
  { id: 'blue', label: 'Bleu Électrique', dot: 'bg-[#3B82F6]' },
  { id: 'cyan', label: 'Cyan Tech', dot: 'bg-[#06B6DA]' },
  { id: 'emerald', label: 'Émeraude', dot: 'bg-[#10B981]' },
  { id: 'amber', label: 'Or Binance', dot: 'bg-[#F59E0B]' },
  { id: 'rose', label: 'Rubis', dot: 'bg-[#F43F5E]' },
];

export default function AdminPage() {
  const {
    isHydrated,
    adminLoggedIn,
    loginAdminAsync,
    logoutAdmin,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    addAccountStockToProduct,
    removeAccountStockFromProduct,
    orders,
    sendOrderChatMessage,
    markOrderChatReadByAdmin,
    markOrderActivated,
    updateClientSubscriptionDelivery,
    paymentConfig,
    updatePaymentConfig,
    resetPaymentConfig,
    supportMessages,
    markSupportMessageRead,
    deleteSupportMessage,
    clientAccounts,
    complaints,
    replyToComplaint,
    updateComplaintStatus,
    deleteComplaint,
    chatbotThreads,
    replyToChatbotThread,
    markChatbotThreadStatus,
    deleteChatbotThread,
    deleteOrder,
    deleteClientAccount,
    deleteClientSubscription,
    resetTestDataAsync,
    showToast,
  } = useStore();

  // Live clock for activated account countdowns
  const [nowMs, setNowMs] = useState<number>(0);
  React.useEffect(() => {
    const startTimer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(interval);
    };
  }, []);

  const [accountFilter, setAccountFilter] = useState<
    'all' | 'alerts' | 'active' | 'expired'
  >('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Login State
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Active Sidebar Module (First module: Preuves, Chat & Comptes)
  const [activeModule, setActiveModule] =
    useState<AdminModule>('client-proofs-chat');
  const [selectedProofOrderId, setSelectedProofOrderId] = useState<string | null>(
    null
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const openClientProofChat = (orderId: string) => {
    setSelectedProofOrderId(orderId);
    markOrderChatReadByAdmin(orderId);
    setActiveModule('client-proofs-chat');
    setMobileSidebarOpen(false);
  };

  // New Subscription Form State
  const [name, setName] = useState('');
  const [shortTagline, setShortTagline] = useState('');
  const [category, setCategory] = useState<ProductCategory>('iptv');
  const [brand, setBrand] = useState<BrandKey>('iptv');
  const [imageUrl, setImageUrl] = useState('');
  const [customAccent, setCustomAccent] = useState<AccentColor>('purple');
  const [badge, setBadge] = useState<'' | 'Top' | 'Populaire' | 'Nouveau'>('Nouveau');
  const [annualPrice, setAnnualPrice] = useState<string>('65');
  const [accountTypeLabel, setAccountTypeLabel] = useState(
    'Accès Privé (12 Mois · Renouvellement inclus)'
  );
  const [accountTypeDesc, setAccountTypeDesc] = useState(
    'Valable 12 Mois avec renouvellement directement depuis votre compte'
  );
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState(
    'Abonnement complet 12 Mois\nRenouvellement inclus depuis votre compte\nSupport 24/7 inclus'
  );
  const [activationGuide, setActivationGuide] = useState('');
  const [isPopularHome, setIsPopularHome] = useState(true);

  // Optional initial stock account on creation
  const [initialEmailOrLogin, setInitialEmailOrLogin] = useState('');
  const [initialSecretOrPin, setInitialSecretOrPin] = useState('');

  // Stock & Guide Drawer State per product
  const [expandedStockProductId, setExpandedStockProductId] = useState<string | null>(
    null
  );
  const [editingGuideText, setEditingGuideText] = useState('');
  const [stockLabel, setStockLabel] = useState('');
  const [stockLogin, setStockLogin] = useState('');
  const [stockSecret, setStockSecret] = useState('');

  // Full Product Edit & Delete Confirmation State in Abonnements & Guides
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(
    null
  );
  const [editName, setEditName] = useState('');
  const [editShortTagline, setEditShortTagline] = useState('');
  const [editCategory, setEditCategory] = useState<ProductCategory>('iptv');
  const [editBrand, setEditBrand] = useState<BrandKey>('iptv');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editCustomAccent, setEditCustomAccent] = useState<AccentColor>('purple');
  const [editBadge, setEditBadge] = useState<'' | 'Top' | 'Populaire' | 'Nouveau'>('');
  const [editAnnualPrice, setEditAnnualPrice] = useState<string>('65');
  const [editAccountTypeLabel, setEditAccountTypeLabel] = useState('');
  const [editAccountTypeDesc, setEditAccountTypeDesc] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editFeaturesText, setEditFeaturesText] = useState('');
  const [editActivationGuide, setEditActivationGuide] = useState('');
  const [editIsPopularHome, setEditIsPopularHome] = useState(true);

  // Quick Verify & Activate modal/panel state inside Commandes & Preuves
  const [quickVerifyOrderId, setQuickVerifyOrderId] = useState<string | null>(null);
  const [quickVerifyLogin, setQuickVerifyLogin] = useState('');
  const [quickVerifySecret, setQuickVerifySecret] = useState('');
  const [quickVerifyGuide, setQuickVerifyGuide] = useState('');
  const [quickProofZoomUrl, setQuickProofZoomUrl] = useState<string | null>(null);

  // Inline delivery editor inside Comptes Activés
  const [editingSubKey, setEditingSubKey] = useState<string | null>(null);
  const [editSubLogin, setEditSubLogin] = useState('');
  const [editSubSecret, setEditSubSecret] = useState('');
  const [editSubGuide, setEditSubGuide] = useState('');

  const previewAnnualPrice = useMemo(() => {
    const num = Number(annualPrice);
    return Number.isFinite(num) && num > 0 ? Math.round(num) : 79;
  }, [annualPrice]);

  const activeGuidesCount = useMemo(
    () => products.filter((p) => Boolean(p.activationGuide?.trim())).length,
    [products]
  );

  const totalOrdersRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.totalUsdt, 0),
    [orders]
  );

  const openComplaints = useMemo(
    () => complaints.filter((c) => c.status !== 'Résolu'),
    [complaints]
  );

  const unreadChatbotCount = useMemo(
    () => chatbotThreads.filter((th) => th.unreadForAdmin).length,
    [chatbotThreads]
  );

  const totalActivatedSubsCount = useMemo(
    () =>
      clientAccounts.reduce(
        (sum, acc) => sum + acc.subscriptions.length,
        0
      ),
    [clientAccounts]
  );

  const pendingProofsAndUnreadCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.unreadForAdmin ||
          (Boolean(o.proofImageUrl || o.chatUnlocked) &&
            o.status !== 'Compte activé' &&
            o.status !== 'Livré')
      ).length,
    [orders]
  );

  const primarySidebarModules: {
    id: AdminModule;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
    hasAlert?: boolean;
  }[] = [
    {
      id: 'client-proofs-chat',
      label: 'Preuves, Chat & Comptes',
      subtitle: 'Preuves de paiement, chat & validation',
      icon: MessageSquare,
      badgeCount: pendingProofsAndUnreadCount,
      hasAlert: pendingProofsAndUnreadCount > 0,
    },
    {
      id: 'overview',
      label: 'Tableau de bord',
      subtitle: 'Vue globale & alertes',
      icon: LayoutDashboard,
      hasAlert: openComplaints.length > 0,
    },
    {
      id: 'add-subscription',
      label: 'Ajouter un abonnement',
      subtitle: 'Créer une offre à vendre',
      icon: PackagePlus,
    },
    {
      id: 'stock-accounts',
      label: 'Abonnements & Guides',
      subtitle: 'Offres 12 Mois & accès à livrer',
      icon: KeyRound,
      badgeCount: products.length,
    },
    {
      id: 'orders',
      label: 'Commandes & Preuves',
      subtitle: 'Vérification Binance & Chat',
      icon: ShoppingBag,
      badgeCount: orders.length,
    },
    {
      id: 'active-accounts',
      label: 'Comptes Activés',
      subtitle: 'Clients, durées & alertes',
      icon: Users,
      badgeCount: totalActivatedSubsCount,
      hasAlert: openComplaints.length > 0,
    },
    {
      id: 'complaints',
      label: 'Réclamations Clients',
      subtitle: 'Problèmes signalés en direct',
      icon: MessageSquareWarning,
      badgeCount: openComplaints.length,
      hasAlert: openComplaints.length > 0,
    },
    {
      id: 'chatbot',
      label: 'Chatbot & Telegram',
      subtitle: 'Messages en direct & lien Telegram',
      icon: MessageCircle,
      badgeCount: unreadChatbotCount,
      hasAlert: unreadChatbotCount > 0,
    },
    {
      id: 'images',
      label: 'Changement des Images',
      subtitle: 'Visuel accueil 1280×720 & offres',
      icon: ImageIcon,
    },
  ];

  const settingsSidebarModule: {
    id: AdminModule;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
    hasAlert?: boolean;
  } = {
    id: 'settings',
    label: 'Paramètres Plateforme',
    subtitle: 'Nom, Logo, Binance & Promos',
    icon: Settings,
  };

  const allModuleMetas = [
    ...primarySidebarModules,
    settingsSidebarModule,
  ];

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await loginAdminAsync(adminId, adminPassword);
    if (!ok) {
      setLoginError('ID ou mot de passe administrateur incorrect.');
      return;
    }
    setLoginError('');
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const basePrice = Number(annualPrice);
    if (!cleanName || !Number.isFinite(basePrice) || basePrice <= 0) {
      showToast('Veuillez saisir un nom et un prix (12 Mois) valide.');
      return;
    }

    const catMeta = CATEGORIES.find((c) => c.id === category);
    const slugBase = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = `prod-${slugBase || 'sub'}-${Date.now().toString(36)}`;
    const durations = buildStandardDurations(basePrice);
    const features = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const stockAccounts: AdminAccountStockItem[] = [];
    if (initialEmailOrLogin.trim()) {
      stockAccounts.push({
        id: `stk-${Date.now()}`,
        label: `${cleanName} #01`,
        emailOrLogin: initialEmailOrLogin.trim(),
        secretOrPin: initialSecretOrPin.trim() || 'À définir',
        durationLabel: '12 Mois',
        status: 'Disponible',
      });
    }

    const newProduct: Product = {
      id,
      slug: `${slugBase || 'abonnement'}-${Date.now().toString(36).slice(-4)}`,
      name: cleanName,
      shortTagline: `${shortTagline.trim() || 'Abonnement Premium'} · 12 Mois`,
      category,
      categoryLabel: catMeta?.label ?? 'IPTV 12 Mois',
      brand,
      imageUrl: imageUrl.trim() || undefined,
      customTitle: cleanName,
      customAccent,
      badge: badge || undefined,
      startingPriceUsdt: durations[0].priceUsdt,
      isPopularHome,
      rating: 5.0,
      reviewsCount: 1,
      deliverySpeed: 'Instantanée (< 5 min)',
      warranty: '12 Mois · Renouvellement depuis votre compte',
      description:
        description.trim() ||
        `Abonnement ${cleanName} valable 12 Mois complets avec renouvellement inclus directement depuis votre compte.`,
      features:
        features.length > 0
          ? features
          : [
              'Abonnement 12 Mois · Renouvellement depuis votre compte',
              `Support ${paymentConfig.siteName || 'Maxxstram'} 24/7`,
            ],
      durations,
      accountTypes: [
        {
          id: 'standard-access',
          label:
            accountTypeLabel.trim() || 'Accès Privé (12 Mois · Renouvellement)',
          description:
            accountTypeDesc.trim() ||
            'Valable 12 Mois avec renouvellement directement depuis votre compte',
          priceDelta: 0,
        },
      ],
      specs: [
        { label: 'Durée', value: '12 Mois' },
        { label: 'Renouvellement', value: 'Depuis votre compte' },
        { label: 'Paiement', value: 'Binance / $' },
        { label: 'Livraison', value: 'Instantanée' },
      ],
      activationGuide:
        activationGuide.trim() ||
        `1. Ouvrez l'application ou le site officiel de ${cleanName}.\n2. Connectez-vous avec les accès fournis ou acceptez l'invitation pour activer votre formule 12 Mois.\n3. Le renouvellement se fait directement depuis votre compte.`,
      stockAccounts,
    };

    addProduct(newProduct);

    setName('');
    setShortTagline('');
    setImageUrl('');
    setDescription('');
    setActivationGuide('');
    setInitialEmailOrLogin('');
    setInitialSecretOrPin('');
    setActiveModule('stock-accounts');
    setExpandedStockProductId(id);
    setEditingGuideText(newProduct.activationGuide ?? '');
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Veuillez sélectionner une image valide (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image trop lourde (max 2 Mo).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        showToast('Image de l’abonnement chargée');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const openProductEditor = (product: Product) => {
    if (editingProductId === product.id) {
      setEditingProductId(null);
      return;
    }
    setExpandedStockProductId(null);
    setConfirmDeleteProductId(null);
    setEditingProductId(product.id);
    setEditName(product.name);
    setEditShortTagline(product.shortTagline);
    setEditCategory(product.category);
    setEditBrand(product.brand);
    setEditImageUrl(product.imageUrl ?? '');
    setEditCustomAccent(product.customAccent ?? 'purple');
    setEditBadge(product.badge ?? '');
    setEditAnnualPrice(String(product.startingPriceUsdt));
    setEditAccountTypeLabel(
      product.accountTypes?.[0]?.label ??
        'Accès Privé (12 Mois · Renouvellement inclus)'
    );
    setEditAccountTypeDesc(
      product.accountTypes?.[0]?.description ??
        'Valable 12 Mois avec renouvellement directement depuis votre compte'
    );
    setEditDescription(product.description);
    setEditFeaturesText(product.features.join('\n'));
    setEditActivationGuide(product.activationGuide ?? '');
    setEditIsPopularHome(product.isPopularHome);
  };

  const handleEditProductImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Veuillez sélectionner une image valide (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image trop lourde (max 2 Mo).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditImageUrl(reader.result);
        showToast('Image mise à jour (cliquez sur Enregistrer)');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProductEdit = (e: React.FormEvent, product: Product) => {
    e.preventDefault();
    const cleanName = editName.trim();
    const basePrice = Number(editAnnualPrice);
    if (!cleanName || !Number.isFinite(basePrice) || basePrice <= 0) {
      showToast('Veuillez saisir un nom et un prix (12 Mois) valide.');
      return;
    }

    const catMeta = CATEGORIES.find((c) => c.id === editCategory);
    const updatedDurations = buildStandardDurations(basePrice);
    const parsedFeatures = editFeaturesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const existingFirstType = product.accountTypes?.[0];
    const updatedAccountTypes = [
      {
        id: existingFirstType?.id ?? 'standard-access',
        label:
          editAccountTypeLabel.trim() ||
          'Accès Privé (12 Mois · Renouvellement)',
        description:
          editAccountTypeDesc.trim() ||
          'Valable 12 Mois avec renouvellement directement depuis votre compte',
        priceDelta: existingFirstType?.priceDelta ?? 0,
      },
      ...(product.accountTypes?.slice(1) ?? []),
    ];

    updateProduct(product.id, {
      name: cleanName,
      customTitle: cleanName,
      shortTagline:
        editShortTagline.trim() || `${cleanName} · Abonnement 12 Mois`,
      category: editCategory,
      categoryLabel: catMeta?.label ?? product.categoryLabel,
      brand: editBrand,
      imageUrl: editImageUrl.trim() || undefined,
      customAccent: editCustomAccent,
      badge: editBadge || undefined,
      startingPriceUsdt: updatedDurations[0].priceUsdt,
      durations: updatedDurations,
      accountTypes: updatedAccountTypes,
      description:
        editDescription.trim() ||
        `Abonnement ${cleanName} valable 12 Mois complets avec renouvellement inclus directement depuis votre compte.`,
      features:
        parsedFeatures.length > 0 ? parsedFeatures : product.features,
      activationGuide: editActivationGuide.trim() || undefined,
      isPopularHome: editIsPopularHome,
    });

    setEditingProductId(null);
  };

  const handleAddStockAccount = (e: React.FormEvent, product: Product) => {
    e.preventDefault();
    if (!stockLogin.trim()) {
      showToast('Veuillez saisir l’email ou identifiant du compte.');
      return;
    }

    const nextIndex = (product.stockAccounts?.length ?? 0) + 1;
    addAccountStockToProduct(product.id, {
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      label: stockLabel.trim() || `${product.name} #0${nextIndex}`,
      emailOrLogin: stockLogin.trim(),
      secretOrPin: stockSecret.trim() || 'Non requis',
      durationLabel: '12 Mois',
      status: 'Disponible',
    });

    setStockLabel('');
    setStockLogin('');
    setStockSecret('');
  };

  if (!adminLoggedIn && !isHydrated) {
    return (
      <main className="flex-1 bg-[#070617] py-16 px-4 flex items-center justify-center text-sm text-[#A5A3C7]">
        Chargement...
      </main>
    );
  }

  // 1. Admin Login View
  if (!adminLoggedIn) {
    return (
      <main className="flex-1 bg-[#070617] py-16 px-4 relative overflow-hidden flex items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[520px] h-[360px] rounded-full bg-[#8B5CF6]/18 blur-[140px]"
        />

        <div className="relative w-full max-w-md rounded-3xl nexora-glass border border-[#8B5CF6]/45 p-7 sm:p-9 shadow-[0_24px_64px_rgba(0,0,0,0.8)]">
          <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/50 flex items-center justify-center mb-5 shadow-[0_0_24px_rgba(139,92,246,0.35)]">
            <Lock className="w-6 h-6 text-[#C4B5FD]" />
          </div>

          <p className="text-xs font-semibold text-[#C4B5FD] uppercase tracking-wider">
            حساب الادمن · {paymentConfig.siteName || 'Maxxstram'} Admin
          </p>
          <h1 className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-white">
            Espace Administrateur
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#A5A3C7]">
            Connectez-vous pour ajouter vos abonnements, gérer les comptes à vendre et suivre les commandes.
          </p>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                ID Administrateur
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-[#8B5CF6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="Entrez votre ID"
                  autoComplete="username"
                  className="w-full rounded-xl bg-[#070617]/90 border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#8B5CF6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Mot de passe"
                  autoComplete="current-password"
                  className="w-full rounded-xl bg-[#070617]/90 border border-white/15 pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Masquer' : 'Afficher'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A5A3C7] hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full nexora-btn-primary rounded-full py-3 px-5 text-sm font-semibold text-white cursor-pointer"
            >
              Accéder au panneau Admin
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#A5A3C7]">
            <Link href="/" className="hover:text-white transition-colors">
              ← Retour à l&apos;accueil
            </Link>
            <span>Accès réservé</span>
          </div>
        </div>
      </main>
    );
  }

  // 2. Admin Dashboard with Vertical Modular Sidebar
  const effectiveModule: AdminModule = activeModule;
  const currentMeta = allModuleMetas.find((m) => m.id === effectiveModule);

  return (
    <main className="flex-1 bg-[#070617] relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-1/4 w-[520px] h-[320px] rounded-full bg-[#8B5CF6]/12 blur-[130px]"
      />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Mobile Sidebar Toggle Bar */}
        <div className="lg:hidden mb-4 flex items-center justify-between rounded-2xl nexora-glass border border-[#8B5CF6]/35 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#C4B5FD]" />
            <div>
              <p className="text-xs font-bold text-white">
                {currentMeta?.label}
              </p>
              <p className="text-[11px] text-[#A5A3C7]">Admin : Amink</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            className="rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/45 p-2 text-white cursor-pointer"
            aria-label="Menu Admin"
          >
            {mobileSidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* VERTICAL LEFT SIDEBAR (Each module clearly separated) */}
          <aside
            className={`w-full lg:w-72 shrink-0 rounded-3xl nexora-glass border border-[#8B5CF6]/35 p-4 lg:sticky lg:top-24 flex flex-col justify-between gap-5 ${
              mobileSidebarOpen ? 'block' : 'hidden lg:flex'
            }`}
          >
            <div className="space-y-5">
              {/* Admin Identity Block */}
              <div className="rounded-2xl bg-[#070617]/85 border border-white/10 p-3.5 flex items-center gap-3">
                <NexoraMark size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                    <span className="text-xs font-bold text-white truncate">
                      Amink · Admin
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A5A3C7] truncate">
                    حساب الادمن {paymentConfig.siteName || 'Maxxstram'}
                  </p>
                </div>
              </div>

              {/* Vertical Navigation Modules */}
              <div>
                <p className="px-2 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#A5A3C7]">
                  Modules Admin
                </p>
                <nav className="space-y-2" aria-label="Navigation Admin">
                  {primarySidebarModules.map((mod) => {
                    const Icon = mod.icon;
                    const isActive = effectiveModule === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => {
                          setActiveModule(mod.id);
                          setMobileSidebarOpen(false);
                        }}
                        className={`w-full rounded-2xl p-3 text-left border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-[#8B5CF6]/30 to-[#3B82F6]/20 border-[#8B5CF6] shadow-[0_0_20px_rgba(139,92,246,0.28)]'
                            : 'bg-[#070617]/65 border-white/8 hover:border-white/25 hover:bg-[#110E2D]/80'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-[#8B5CF6] text-white'
                                : 'bg-white/6 text-[#C4B5FD]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="block font-display font-bold text-xs text-white truncate">
                              {mod.label}
                            </span>
                            <span className="block text-[11px] text-[#A5A3C7] truncate">
                              {mod.subtitle}
                            </span>
                          </div>
                        </div>

                        {typeof mod.badgeCount === 'number' ? (
                          <span
                            className={`font-mono-tabular text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 inline-flex items-center gap-1 ${
                              mod.hasAlert && mod.badgeCount > 0
                                ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                                : 'bg-white/10 text-white'
                            }`}
                          >
                            {mod.hasAlert && mod.badgeCount > 0 && (
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                            )}
                            {mod.badgeCount}
                          </span>
                        ) : (
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-white' : 'text-[#A5A3C7]/60'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}

                  {/* Platform Settings */}
                  {(() => {
                    const SettingsIcon = settingsSidebarModule.icon;
                    const isSettingsActive =
                      effectiveModule === settingsSidebarModule.id;
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModule(settingsSidebarModule.id);
                          setMobileSidebarOpen(false);
                        }}
                        className={`w-full rounded-2xl p-3 text-left border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isSettingsActive
                            ? 'bg-gradient-to-r from-[#8B5CF6]/30 to-[#3B82F6]/20 border-[#8B5CF6] shadow-[0_0_20px_rgba(139,92,246,0.28)]'
                            : 'bg-[#070617]/65 border-white/8 hover:border-white/25 hover:bg-[#110E2D]/80'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isSettingsActive
                                ? 'bg-[#8B5CF6] text-white'
                                : 'bg-white/6 text-[#C4B5FD]'
                            }`}
                          >
                            <SettingsIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="block font-display font-bold text-xs text-white truncate">
                              {settingsSidebarModule.label}
                            </span>
                            <span className="block text-[11px] text-[#A5A3C7] truncate">
                              {settingsSidebarModule.subtitle}
                            </span>
                          </div>
                        </div>

                        <ChevronRight
                          className={`w-4 h-4 shrink-0 ${
                            isSettingsActive ? 'text-white' : 'text-[#A5A3C7]/60'
                          }`}
                        />
                      </button>
                    );
                  })()}
                </nav>
              </div>
            </div>

            {/* Bottom Sidebar Actions */}
            <div className="pt-4 border-t border-white/10 space-y-2">
              <Link
                href="/boutique"
                className="w-full rounded-xl bg-[#191442] hover:bg-[#231D5B] border border-[#8B5CF6]/45 px-3.5 py-2.5 text-xs font-semibold text-white flex items-center justify-between transition-colors"
              >
                <span>Voir la Boutique</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C4B5FD]" />
              </Link>
              <button
                type="button"
                onClick={logoutAdmin}
                className="w-full rounded-xl bg-rose-500/12 hover:bg-rose-500/22 border border-rose-400/30 px-3.5 py-2.5 text-xs font-semibold text-rose-200 flex items-center justify-between cursor-pointer transition-colors"
              >
                <span>Déconnexion</span>
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>

          {/* MAIN RIGHT WORKSPACE (Active Module Only) */}
          <section className="flex-1 min-w-0 w-full space-y-6">
            {/* Module Header */}
            <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
                  Module Administrateur
                </p>
                <h1 className="mt-0.5 font-display font-extrabold text-2xl text-white">
                  {currentMeta?.label}
                </h1>
                <p className="text-xs sm:text-sm text-[#A5A3C7] mt-0.5">
                  {currentMeta?.subtitle}
                </p>
              </div>

              {effectiveModule !== 'add-subscription' && (
                <button
                  type="button"
                  onClick={() => setActiveModule('add-subscription')}
                  className="nexora-btn-primary rounded-full px-4 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nouvel abonnement</span>
                </button>
              )}
            </div>

            {/* Global Alert Banner for Open Complaints on Activated Accounts */}
            {openComplaints.length > 0 && effectiveModule !== 'complaints' && (
              <div className="rounded-2xl bg-rose-500/12 border border-rose-500/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/45 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-5 h-5 text-rose-300" />
                  </div>
                  <div className="text-xs sm:text-sm">
                    <p className="font-bold text-rose-200">
                      Alerte : {openComplaints.length} réclamation(s) client en attente sur des comptes activés
                    </p>
                    <p className="text-[#E2E0F5]/80 text-xs">
                      Vérifiez les problèmes signalés et répondez directement aux comptes concernés.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveModule('complaints')}
                    className="rounded-full bg-rose-500 hover:bg-rose-400 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Voir les réclamations ({openComplaints.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountFilter('alerts');
                      setActiveModule('active-accounts');
                    }}
                    className="rounded-full bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Comptes signalés
                  </button>
                </div>
              </div>
            )}

            {/* MODULE 0 (FIRST): CLIENT PROOFS, CHAT & LINKED CUSTOMER ACCOUNTS */}
            {effectiveModule === 'client-proofs-chat' && (
              <AdminClientProofsChatWorkspace
                orders={orders}
                clientAccounts={clientAccounts}
                products={products}
                siteName={paymentConfig.siteName || 'Maxxstram'}
                selectedOrderId={selectedProofOrderId}
                onSelectOrder={(orderId) => {
                  setSelectedProofOrderId(orderId);
                  markOrderChatReadByAdmin(orderId);
                }}
                onSendMessage={(orderId, text) => {
                  sendOrderChatMessage(orderId, text, 'owner');
                }}
                onActivateOrder={(orderId, delivery) => {
                  markOrderActivated(orderId, delivery);
                }}
                onUpdateDelivery={updateClientSubscriptionDelivery}
                onDeleteOrder={deleteOrder}
                onNotify={showToast}
                onOpenAccountModule={() => setActiveModule('active-accounts')}
              />
            )}

            {/* MODULE 1: OVERVIEW */}
            {effectiveModule === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="rounded-2xl bg-[#0D0B24] border border-white/10 p-5">
                    <span className="text-xs text-[#A5A3C7] flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#8B5CF6]" />
                      <span>Abonnements publiés</span>
                    </span>
                    <p className="mt-2 font-mono-tabular font-extrabold text-3xl text-white">
                      {products.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#0D0B24] border border-white/10 p-5">
                    <span className="text-xs text-[#A5A3C7] flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-emerald-400" />
                      <span>Comptes clients activés</span>
                    </span>
                    <p className="mt-2 font-mono-tabular font-extrabold text-3xl text-white">
                      {totalActivatedSubsCount}
                    </p>
                  </div>
                  <div
                    className={`rounded-2xl border p-5 ${
                      openComplaints.length > 0
                        ? 'bg-rose-500/12 border-rose-400/45'
                        : 'bg-[#0D0B24] border-white/10'
                    }`}
                  >
                    <span className="text-xs text-[#A5A3C7] flex items-center gap-1.5">
                      <MessageSquareWarning className="w-4 h-4 text-rose-400" />
                      <span>Réclamations ouvertes</span>
                    </span>
                    <p className="mt-2 font-mono-tabular font-extrabold text-3xl text-white">
                      {openComplaints.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#0D0B24] border border-white/10 p-5">
                    <span className="text-xs text-[#A5A3C7] flex items-center gap-1.5">
                      <Wallet className="w-4 h-4 text-[#F59E0B]" />
                      <span>Volume total ({activeGuidesCount} guides)</span>
                    </span>
                    <p className="mt-2 font-mono-tabular font-extrabold text-3xl text-white">
                      {totalOrdersRevenue} $
                    </p>
                  </div>
                </div>

                {/* Real-Time Storefront Visitor Counter (Day / Month / Year) */}
                <AdminVisitorAnalyticsCard />

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveModule('active-accounts')}
                    className="rounded-3xl nexora-glass border border-[#8B5CF6]/40 hover:border-[#8B5CF6] p-6 text-left transition-all cursor-pointer group"
                  >
                    <Users className="w-7 h-7 text-[#C4B5FD] mb-3" />
                    <h2 className="font-display font-bold text-lg text-white group-hover:text-[#C4B5FD]">
                      Superviser les comptes activés ({totalActivatedSubsCount})
                    </h2>
                    <p className="mt-1 text-xs text-[#A5A3C7]">
                      Consultez la date d&apos;achat, la durée restante (12 Mois) et repérez instantanément les comptes ayant signalé un problème.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModule('complaints')}
                    className="rounded-3xl nexora-glass border border-amber-400/35 hover:border-amber-400 p-6 text-left transition-all cursor-pointer group"
                  >
                    <MessageSquareWarning className="w-7 h-7 text-amber-300 mb-3" />
                    <h2 className="font-display font-bold text-lg text-white group-hover:text-amber-300">
                      Gérer les réclamations clients ({openComplaints.length} ouvertes)
                    </h2>
                    <p className="mt-1 text-xs text-[#A5A3C7]">
                      Recevez automatiquement les tickets envoyés depuis l&apos;Espace Client et répondez aux abonnés en difficulté.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModule('chatbot')}
                    className="rounded-3xl nexora-glass border border-[#229ED9]/45 hover:border-[#229ED9] p-6 text-left transition-all cursor-pointer group"
                  >
                    <MessageCircle className="w-7 h-7 text-[#7DD3FC] mb-3" />
                    <h2 className="font-display font-bold text-lg text-white group-hover:text-[#7DD3FC]">
                      Chatbot &amp; Telegram ({unreadChatbotCount} non lus)
                    </h2>
                    <p className="mt-1 text-xs text-[#A5A3C7]">
                      Répondez aux messages du Chatbot en direct et configurez votre lien ou numéro Telegram.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModule('images')}
                    className="rounded-3xl nexora-glass border border-[#06B6DA]/45 hover:border-[#06B6DA] p-6 text-left transition-all cursor-pointer group"
                  >
                    <ImageIcon className="w-7 h-7 text-[#67E8F9] mb-3" />
                    <h2 className="font-display font-bold text-lg text-white group-hover:text-[#67E8F9]">
                      Changement des Images
                    </h2>
                    <p className="mt-1 text-xs text-[#A5A3C7]">
                      Remplacez le visuel principal 1280×720 de l&apos;accueil ou les images de la boutique par upload ou lien.
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* MODULE 2: ADD SUBSCRIPTION FORM (Standalone Module) */}
            {effectiveModule === 'add-subscription' && (
              <form
                onSubmit={handleCreateProduct}
                className="rounded-3xl nexora-glass border border-[#8B5CF6]/40 p-6 sm:p-8 space-y-5"
              >
                {/* Live Card Preview */}
                <div className="rounded-2xl bg-[#070617]/85 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-28 h-20 rounded-xl overflow-hidden border border-white/10 shrink-0">
                      <BrandArtwork
                        brand={brand}
                        variant="card"
                        imageUrl={imageUrl.trim() || undefined}
                        customTitle={name || 'Nouveau Service'}
                        customAccent={customAccent}
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
                        Aperçu Boutique
                      </span>
                      <p className="font-display font-bold text-base text-white truncate">
                        {name || 'Nom de l’abonnement'}
                      </p>
                      <p className="text-xs text-[#A5A3C7] truncate">
                        {shortTagline || '4K Ultra HD · Livraison rapide'}
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="block text-[11px] text-emerald-300 font-semibold">
                      Formule 12 Mois · Toujours disponible
                    </span>
                    <span className="font-mono-tabular font-extrabold text-xl text-emerald-300">
                      {previewAnnualPrice} $ / 12 Mois
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Nom du service *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex : Mega IPTV 4K, Atlas Pro IPTV..."
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Sous-titre court
                    </label>
                    <input
                      type="text"
                      value={shortTagline}
                      onChange={(e) => setShortTagline(e.target.value)}
                      placeholder="Ex : 4 Écrans · Sans Pub"
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Catégorie
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as ProductCategory)
                      }
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    >
                      {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Prix 12 Mois ($) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={annualPrice}
                      onChange={(e) => setAnnualPrice(e.target.value)}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-sm font-mono-tabular text-white focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Badge
                    </label>
                    <select
                      value={badge}
                      onChange={(e) =>
                        setBadge(
                          e.target.value as '' | 'Top' | 'Populaire' | 'Nouveau'
                        )
                      }
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    >
                      <option value="">Aucun</option>
                      <option value="Nouveau">Nouveau</option>
                      <option value="Populaire">Populaire</option>
                      <option value="Top">Top</option>
                    </select>
                  </div>
                </div>

                {/* Single Annual Plan Preview */}
                <div className="rounded-2xl bg-[#070617]/80 border border-[#8B5CF6]/35 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-white">
                    <RefreshCw className="w-4 h-4 text-[#06B6DA] shrink-0" />
                    <span>
                      <strong>Durée unique : 12 Mois</strong> · Renouvellement directement depuis le compte du client.
                    </span>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 rounded-full">
                    {previewAnnualPrice} $ / 12 Mois · Toujours disponible
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Icône / Template visuel
                    </label>
                    <select
                      value={brand}
                      onChange={(e) => setBrand(e.target.value as BrandKey)}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    >
                      <option value="iptv">IPTV Générique</option>
                      <option value="movietop">MovieTop IPTV (Visuel)</option>
                      <option value="shark">Shark IPTV 4K (Visuel)</option>
                      <option value="alpha-acs">Alpha ACs (Visuel)</option>
                      <option value="sonic">Sonic TV (Visuel)</option>
                      <option value="smartx2-4k">SmartX2 4K Ultra HD (Visuel)</option>
                      <option value="matador">Matador Pro (Visuel)</option>
                      <option value="xstream">Xstream IPTV (Visuel)</option>
                      <option value="mmtv">MMTV (Visuel)</option>
                      <option value="mistar">Mi Star IPTV (Visuel)</option>
                      <option value="custom">
                        Carte Personnalisée {paymentConfig.siteName || 'Maxxstram'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Couleur d&apos;accent (carte personnalisée)
                    </label>
                    <div className="flex items-center gap-2.5 pt-1.5">
                      {ACCENT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.label}
                          onClick={() => setCustomAccent(opt.id)}
                          className={`w-7 h-7 rounded-full ${opt.dot} cursor-pointer transition-transform ${
                            customAccent === opt.id
                              ? 'ring-2 ring-white scale-110'
                              : 'opacity-65 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Product Image Upload or URL */}
                <div className="rounded-2xl bg-[#070617]/80 border border-white/12 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-white flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#C4B5FD]" />
                      <span>Image de l&apos;abonnement (Upload ou Lien URL)</span>
                    </label>
                    {imageUrl.trim() && (
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="text-[11px] font-medium text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Supprimer l&apos;image</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Link2 className="w-4 h-4 text-[#8B5CF6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={imageUrl.startsWith('data:') ? '' : imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder={
                          imageUrl.startsWith('data:')
                            ? 'Image locale importée (ou collez un lien URL ici)'
                            : 'Collez le lien de l’image (https://...)'
                        }
                        className="w-full rounded-xl bg-[#0D0B24] border border-white/15 pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                      />
                    </div>

                    <label className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/50 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors shrink-0 whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5 text-[#C4B5FD]" />
                      <span>
                        {imageUrl.startsWith('data:')
                          ? 'Changer l’image'
                          : 'Importer une image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProductImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <p className="text-[11px] text-[#A5A3C7]">
                    Importez une image (paysage ou portrait, adaptée automatiquement au cadre d&apos;affichage) ou collez un lien URL. Si vide, le modèle visuel sélectionné ci-dessus sera utilisé.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Type d&apos;accès
                    </label>
                    <input
                      type="text"
                      value={accountTypeLabel}
                      onChange={(e) => setAccountTypeLabel(e.target.value)}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Note d&apos;accès
                    </label>
                    <input
                      type="text"
                      value={accountTypeDesc}
                      onChange={(e) => setAccountTypeDesc(e.target.value)}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Description
                    </label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Décrivez cet abonnement..."
                      className="w-full min-h-[96px] resize-y rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      Avantages inclus (1 par ligne)
                    </label>
                    <textarea
                      rows={4}
                      value={featuresText}
                      onChange={(e) => setFeaturesText(e.target.value)}
                      className="w-full min-h-[96px] resize-y rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>

                {/* Complete Activation Guide (Auto-sent in Client Chat after payment validation) */}
                <div className="rounded-2xl bg-[#0D0B24] border border-[#8B5CF6]/45 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-[#C4B5FD] flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#06B6DA]" />
                      <span>
                        Guide complet d&apos;activation (envoyé automatiquement dans le chat après confirmation du paiement)
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setActivationGuide(
                          `1. Téléchargez / ouvrez l'application ${name.trim() || 'du service'}.\n2. Connectez-vous avec l'email et le mot de passe envoyés ci-dessus.\n3. Sélectionnez votre profil ou activez le code reçu.\n4. En cas de question, répondez directement dans ce chat (Support 24/7).`
                        )
                      }
                      className="text-[11px] font-semibold text-cyan-300 hover:text-white bg-[#070617] border border-cyan-400/35 px-2.5 py-1 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      Charger un modèle
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    value={activationGuide}
                    onChange={(e) => setActivationGuide(e.target.value)}
                    placeholder="Ex : 1. Ouvrez l'application... 2. Entrez l'email et le mot de passe... 3. Activez votre profil..."
                    className="w-full min-h-[130px] resize-y rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-xs text-white leading-relaxed placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#06B6DA]"
                  />
                </div>

                {/* First Stock Credential */}
                <div className="rounded-2xl bg-[#0D0B24] border border-[#06B6DA]/35 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4" />
                      <span>Premier compte prêt à vendre (Optionnel)</span>
                    </span>
                    <span className="text-[11px] font-semibold text-[#C4B5FD] bg-[#070617] border border-white/10 px-2.5 py-0.5 rounded-full">
                      Durée : 12 Mois
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={initialEmailOrLogin}
                      onChange={(e) => setInitialEmailOrLogin(e.target.value)}
                      placeholder="Email / Identifiant"
                      className="rounded-xl bg-[#070617] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#06B6DA]"
                    />
                    <input
                      type="text"
                      value={initialSecretOrPin}
                      onChange={(e) => setInitialSecretOrPin(e.target.value)}
                      placeholder="Mot de passe / Code PIN"
                      className="rounded-xl bg-[#070617] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#06B6DA]"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <label className="flex items-center gap-2.5 text-xs text-white/90 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPopularHome}
                      onChange={(e) => setIsPopularHome(e.target.checked)}
                      className="accent-[#8B5CF6] w-4 h-4 rounded"
                    />
                    <span>Afficher sur la page d&apos;accueil</span>
                  </label>

                  <button
                    type="submit"
                    className="nexora-btn-primary rounded-full py-3 px-6 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Publier l&apos;abonnement</span>
                  </button>
                </div>
              </form>
            )}

            {/* MODULE 3: STOCK & ACCOUNTS MANAGER (Standalone Module) */}
            {effectiveModule === 'stock-accounts' && (() => {
              const cleanProductQuery = productSearchQuery.trim().toLowerCase();
              const filteredProducts = cleanProductQuery
                ? products.filter(
                    (p) =>
                      p.name.toLowerCase().includes(cleanProductQuery) ||
                      p.categoryLabel.toLowerCase().includes(cleanProductQuery) ||
                      p.shortTagline.toLowerCase().includes(cleanProductQuery)
                  )
                : products;

              return (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#070617]/90 border border-emerald-400/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-[#C7C5E2]">
                    <span className="font-semibold text-white">
                      Catalogue &amp; Contrôle des Abonnements ({products.length}) :
                    </span>{' '}
                    modifiez les tarifs, images, descriptions ou supprimez n&apos;importe quel abonnement du catalogue.
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 px-3 py-1 rounded-full shrink-0 self-start sm:self-auto">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Toujours disponible
                  </span>
                </div>

                {/* Search bar for fast subscription lookup */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#A5A3C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    placeholder="Rechercher un abonnement à modifier ou supprimer..."
                    className="w-full rounded-2xl bg-[#0D0B24] border border-white/12 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="rounded-2xl bg-[#0D0B24] border border-white/10 p-8 text-center space-y-3">
                    <p className="text-sm text-[#A5A3C7]">
                      {products.length === 0
                        ? 'Aucun abonnement dans le catalogue pour le moment.'
                        : 'Aucun abonnement ne correspond à votre recherche.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveModule('add-subscription')}
                      className="nexora-btn-primary rounded-full px-4 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ajouter un abonnement</span>
                    </button>
                  </div>
                ) : (
                  filteredProducts.map((product) => {
                  const isExpanded = expandedStockProductId === product.id;
                  const isEditing = editingProductId === product.id;
                  const isConfirmingDelete = confirmDeleteProductId === product.id;
                  const credentialsCount = product.stockAccounts?.length ?? 0;

                  return (
                    <div
                      key={product.id}
                      className={`rounded-2xl bg-[#0D0B24] border p-5 transition-colors ${
                        isEditing
                          ? 'border-[#8B5CF6]'
                          : 'border-white/10 hover:border-[#8B5CF6]/40'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-24 h-16 rounded-xl overflow-hidden border border-white/10 shrink-0">
                            <BrandArtwork
                              brand={product.brand}
                              variant="card"
                              imageUrl={product.imageUrl}
                              customTitle={product.customTitle ?? product.name}
                              customAccent={product.customAccent}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display font-bold text-base text-white truncate">
                                {product.name}
                              </h3>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 text-[#C4B5FD] border border-[#8B5CF6]/35">
                                Durée : 12 Mois
                              </span>
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                Disponible
                              </span>
                              {product.isPopularHome && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                                  Accueil
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#A5A3C7] truncate mt-0.5">
                              {product.categoryLabel} ·{' '}
                              <span className="font-mono-tabular font-bold text-white">
                                {product.startingPriceUsdt} $ / 12 Mois
                              </span>{' '}
                              · Renouvellement depuis compte
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => openProductEditor(product)}
                            className={`rounded-full px-3.5 py-2 text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                              isEditing
                                ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white'
                                : 'bg-[#8B5CF6]/20 border-[#8B5CF6]/55 text-[#E9D5FF] hover:bg-[#8B5CF6]/35 hover:text-white'
                            }`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{isEditing ? 'Fermer édition' : 'Modifier'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingProductId(null);
                              setConfirmDeleteProductId(null);
                              if (isExpanded) {
                                setExpandedStockProductId(null);
                              } else {
                                setExpandedStockProductId(product.id);
                                setEditingGuideText(product.activationGuide ?? '');
                              }
                            }}
                            className={`rounded-full px-3.5 py-2 text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                              isExpanded
                                ? 'bg-[#06B6DA]/20 border-[#06B6DA] text-cyan-200'
                                : 'bg-[#070617] border-white/15 text-white hover:border-[#06B6DA]/60'
                            }`}
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>
                              Comptes &amp; Guide
                              {credentialsCount > 0 ? ` (${credentialsCount})` : ''}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateProduct(product.id, {
                                isPopularHome: !product.isPopularHome,
                              })
                            }
                            className="rounded-full bg-[#070617] border border-white/15 hover:border-[#8B5CF6]/60 px-3.5 py-2 text-xs text-[#C4B5FD] cursor-pointer whitespace-nowrap"
                          >
                            {product.isPopularHome ? 'Retirer Accueil' : 'Mettre Accueil'}
                          </button>

                          {!isConfirmingDelete ? (
                            <button
                              type="button"
                              aria-label={`Supprimer ${product.name}`}
                              onClick={() => {
                                setEditingProductId(null);
                                setExpandedStockProductId(null);
                                setConfirmDeleteProductId(product.id);
                              }}
                              className="rounded-full bg-rose-500/12 border border-rose-400/35 hover:bg-rose-500/25 px-3.5 py-2 text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Supprimer</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-400/60 p-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(product.id);
                                  setConfirmDeleteProductId(null);
                                  if (editingProductId === product.id) {
                                    setEditingProductId(null);
                                  }
                                  if (expandedStockProductId === product.id) {
                                    setExpandedStockProductId(null);
                                  }
                                }}
                                className="rounded-full bg-rose-500 hover:bg-rose-400 px-3 py-1 text-xs font-bold text-white cursor-pointer"
                              >
                                Confirmer
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProductId(null)}
                                className="rounded-full px-2.5 py-1 text-xs font-semibold text-white/85 hover:text-white cursor-pointer"
                              >
                                Annuler
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {isEditing && (
                        <form
                          onSubmit={(e) => handleSaveProductEdit(e, product)}
                          className="mt-4 pt-4 border-t border-[#8B5CF6]/35 space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#C4B5FD] flex items-center gap-1.5">
                              <Pencil className="w-4 h-4" />
                              <span>Modifier l&apos;abonnement : {product.name}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingProductId(null)}
                              className="text-xs text-[#A5A3C7] hover:text-white cursor-pointer"
                            >
                              Fermer
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Nom du service *
                              </label>
                              <input
                                type="text"
                                required
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Sous-titre court
                              </label>
                              <input
                                type="text"
                                value={editShortTagline}
                                onChange={(e) => setEditShortTagline(e.target.value)}
                                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Catégorie
                              </label>
                              <select
                                value={editCategory}
                                onChange={(e) =>
                                  setEditCategory(e.target.value as ProductCategory)
                                }
                                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              >
                                {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                                  <option key={cat.id} value={cat.id}>
                                    {cat.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Prix 12 Mois ($) *
                              </label>
                              <input
                                type="number"
                                min={1}
                                step={1}
                                required
                                value={editAnnualPrice}
                                onChange={(e) => setEditAnnualPrice(e.target.value)}
                                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2 text-xs font-mono-tabular text-white focus:outline-none focus:border-[#8B5CF6]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Badge
                              </label>
                              <select
                                value={editBadge}
                                onChange={(e) =>
                                  setEditBadge(
                                    e.target.value as '' | 'Top' | 'Populaire' | 'Nouveau'
                                  )
                                }
                                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              >
                                <option value="">Aucun</option>
                                <option value="Nouveau">Nouveau</option>
                                <option value="Populaire">Populaire</option>
                                <option value="Top">Top</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Modèle visuel
                              </label>
                              <select
                                value={editBrand}
                                onChange={(e) => setEditBrand(e.target.value as BrandKey)}
                                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              >
                                <option value="iptv">IPTV Générique</option>
                                <option value="movietop">MovieTop IPTV (Visuel)</option>
                                <option value="shark">Shark IPTV 4K (Visuel)</option>
                                <option value="alpha-acs">Alpha ACs (Visuel)</option>
                                <option value="sonic">Sonic TV (Visuel)</option>
                                <option value="smartx2-4k">SmartX2 4K Ultra HD (Visuel)</option>
                                <option value="matador">Matador Pro (Visuel)</option>
                                <option value="xstream">Xstream IPTV (Visuel)</option>
                                <option value="mmtv">MMTV (Visuel)</option>
                                <option value="mistar">Mi Star IPTV (Visuel)</option>
                                <option value="custom">
                                  Carte Personnalisée {paymentConfig.siteName || 'Maxxstram'}
                                </option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Couleur d&apos;accent (carte personnalisée)
                              </label>
                              <div className="flex items-center gap-2 pt-1.5">
                                {ACCENT_OPTIONS.map((opt) => (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    title={opt.label}
                                    onClick={() => setEditCustomAccent(opt.id)}
                                    className={`w-6 h-6 rounded-full ${opt.dot} cursor-pointer transition-transform ${
                                      editCustomAccent === opt.id
                                        ? 'ring-2 ring-white scale-110'
                                        : 'opacity-65 hover:opacity-100'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Image Editor */}
                          <div className="rounded-xl bg-[#070617]/80 border border-white/12 p-3.5 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-white flex items-center gap-1.5">
                                <ImageIcon className="w-3.5 h-3.5 text-[#C4B5FD]" />
                                <span>Image de l&apos;abonnement</span>
                              </span>
                              {editImageUrl.trim() && (
                                <button
                                  type="button"
                                  onClick={() => setEditImageUrl('')}
                                  className="text-[11px] font-medium text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Retirer l&apos;image</span>
                                </button>
                              )}
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2.5">
                              <input
                                type="text"
                                value={
                                  editImageUrl.startsWith('data:') ? '' : editImageUrl
                                }
                                onChange={(e) => setEditImageUrl(e.target.value)}
                                placeholder={
                                  editImageUrl.startsWith('data:')
                                    ? 'Image locale importée (ou collez une URL)'
                                    : 'Lien de l’image (https://...)'
                                }
                                className="flex-1 rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                              />
                              <label className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/50 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer shrink-0">
                                <Upload className="w-3.5 h-3.5 text-[#C4B5FD]" />
                                <span>Importer</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleEditProductImageUpload}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Type d&apos;accès
                              </label>
                              <input
                                type="text"
                                value={editAccountTypeLabel}
                                onChange={(e) => setEditAccountTypeLabel(e.target.value)}
                                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Note d&apos;accès
                              </label>
                              <input
                                type="text"
                                value={editAccountTypeDesc}
                                onChange={(e) => setEditAccountTypeDesc(e.target.value)}
                                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Description
                              </label>
                              <textarea
                                rows={3}
                                value={editDescription}
                                onChange={(e) => setEditDescription(e.target.value)}
                                className="w-full min-h-[84px] resize-y rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                                Avantages inclus (1 par ligne)
                              </label>
                              <textarea
                                rows={3}
                                value={editFeaturesText}
                                onChange={(e) => setEditFeaturesText(e.target.value)}
                                className="w-full min-h-[84px] resize-y rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-[#D1CFE8] mb-1">
                              Guide d&apos;activation (envoyé dans le chat après paiement)
                            </label>
                            <textarea
                              rows={3}
                              value={editActivationGuide}
                              onChange={(e) => setEditActivationGuide(e.target.value)}
                              className="w-full min-h-[84px] resize-y rounded-xl bg-[#070617]/90 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#06B6DA]"
                            />
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                            <label className="flex items-center gap-2 text-xs text-white/90 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editIsPopularHome}
                                onChange={(e) => setEditIsPopularHome(e.target.checked)}
                                className="accent-[#8B5CF6] w-4 h-4 rounded"
                              />
                              <span>Afficher sur la page d&apos;accueil</span>
                            </label>

                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setEditingProductId(null)}
                                className="rounded-full bg-white/8 hover:bg-white/15 border border-white/15 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                              >
                                Annuler
                              </button>
                              <button
                                type="submit"
                                className="nexora-btn-primary rounded-full px-5 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Enregistrer les modifications</span>
                              </button>
                            </div>
                          </div>
                        </form>
                      )}

                      {isExpanded && (
                        <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
                          {/* Activation Guide Editor for this Product */}
                          <div className="rounded-xl bg-[#070617]/90 border border-[#8B5CF6]/40 p-4 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#C4B5FD] flex items-center gap-1.5">
                                <BookOpen className="w-4 h-4 text-[#8B5CF6]" />
                                <span>
                                  Guide d&apos;activation envoyé dans le chat ({product.name})
                                </span>
                              </span>
                            </div>
                            <textarea
                              rows={4}
                              value={editingGuideText}
                              onChange={(e) => setEditingGuideText(e.target.value)}
                              placeholder="Saisissez les étapes d'activation de cet abonnement..."
                              className="w-full min-h-[110px] resize-y rounded-lg bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white leading-relaxed focus:outline-none focus:border-[#8B5CF6]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateProduct(product.id, {
                                  activationGuide: editingGuideText.trim(),
                                })
                              }
                              className="rounded-full bg-[#8B5CF6]/25 hover:bg-[#8B5CF6]/35 border border-[#8B5CF6]/55 px-4 py-1.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>Enregistrer le guide</span>
                            </button>
                          </div>

                          <form
                            onSubmit={(e) => handleAddStockAccount(e, product)}
                            className="rounded-xl bg-[#070617]/90 border border-[#06B6DA]/30 p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-white">
                                Ajouter un compte {product.name} prêt à livrer (optionnel) :
                              </span>
                              <span className="text-[11px] font-semibold text-[#C4B5FD]">
                                Durée : 12 Mois · Renouvellement inclus
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <input
                                type="text"
                                value={stockLabel}
                                onChange={(e) => setStockLabel(e.target.value)}
                                placeholder="Réf (ex: Compte #1)"
                                className="rounded-lg bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#06B6DA]"
                              />
                              <input
                                type="text"
                                required
                                value={stockLogin}
                                onChange={(e) => setStockLogin(e.target.value)}
                                placeholder="Email / Identifiant *"
                                className="rounded-lg bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#06B6DA]"
                              />
                              <input
                                type="text"
                                value={stockSecret}
                                onChange={(e) => setStockSecret(e.target.value)}
                                placeholder="Mot de passe / PIN"
                                className="rounded-lg bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#06B6DA]"
                              />
                            </div>
                            <button
                              type="submit"
                              className="rounded-full bg-[#06B6DA]/20 hover:bg-[#06B6DA]/30 border border-[#06B6DA]/50 px-4 py-2 text-xs font-semibold text-cyan-200 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Enregistrer le compte (12 Mois)</span>
                            </button>
                          </form>

                          {credentialsCount === 0 ? (
                            <p className="text-xs text-[#A5A3C7] italic px-1">
                              Aucun identifiant enregistré à l&apos;avance — cet abonnement (12 Mois) reste toujours disponible à l&apos;achat et les accès sont livrés dans le chat après validation.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {product.stockAccounts?.map((acc) => (
                                <div
                                  key={acc.id}
                                  className="rounded-xl bg-[#070617]/75 border border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                                >
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-white">
                                        {acc.label}
                                      </span>
                                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                                        {acc.status} · 12 Mois
                                      </span>
                                    </div>
                                    <p className="font-mono-tabular text-[#C4B5FD]">
                                      ID : {acc.emailOrLogin} · Code : {acc.secretOrPin}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeAccountStockFromProduct(
                                        product.id,
                                        acc.id
                                      )
                                    }
                                    className="text-rose-300 hover:text-rose-200 p-1.5 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                                    aria-label="Retirer ce compte"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
                )}
              </div>
              );
            })()}

            {/* MODULE 4: ORDERS & BINANCE PROOFS (Standalone Module) */}
            {effectiveModule === 'orders' && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-8 text-center text-sm text-[#A5A3C7]">
                    Aucune commande reçue pour le moment.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {orders.map((order) => {
                      const isActivated =
                        order.status === 'Compte activé' ||
                        order.status === 'Livré';
                      const isQuickVerifying = quickVerifyOrderId === order.id;
                      const clientMsgs = (order.chatMessages ?? []).filter(
                        (m) => m.sender === 'client'
                      );
                      const lastClientMsg =
                        clientMsgs[clientMsgs.length - 1] ?? null;

                      const openQuickVerify = () => {
                        if (isQuickVerifying) {
                          setQuickVerifyOrderId(null);
                          return;
                        }
                        const firstItem = order.items?.[0];
                        const matchedProd = firstItem
                          ? products.find((p) => p.id === firstItem.productId)
                          : undefined;
                        setQuickVerifyOrderId(order.id);
                        setQuickVerifyLogin('');
                        setQuickVerifySecret('');
                        setQuickVerifyGuide(
                          matchedProd?.activationGuide ?? ''
                        );
                      };

                      return (
                        <div
                          key={order.id}
                          className={`rounded-2xl bg-[#0D0B24] border p-5 flex flex-col justify-between gap-4 ${
                            isActivated
                              ? 'border-emerald-500/35'
                              : order.proofImageUrl
                                ? 'border-amber-400/40'
                                : 'border-white/10'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono-tabular font-bold text-sm text-white">
                                #{order.id}
                              </span>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                  isActivated
                                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                                    : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                                }`}
                              >
                                {order.status}
                              </span>
                            </div>

                            <div>
                              <p className="text-xs text-[#A5A3C7]">
                                Client :{' '}
                                <span className="text-white font-medium">
                                  {order.customerName ??
                                    `Client ${paymentConfig.siteName || 'Maxxstram'}`}
                                </span>{' '}
                                ({order.customerEmail ?? '—'})
                              </p>
                              <p className="mt-1 text-xs text-[#C7C5E2]">
                                {order.itemsSummary}
                              </p>
                              <div className="mt-2 flex items-center justify-between text-xs">
                                <span className="text-[#A5A3C7]">
                                  {order.paymentMethod}
                                  {order.txReference
                                    ? ` · TX: ${order.txReference}`
                                    : ''}
                                </span>
                                <span className="font-mono-tabular font-bold text-white">
                                  {order.totalUsdt} $
                                </span>
                              </div>
                            </div>

                            {/* Payment Proof Preview inside Order Card */}
                            {order.proofImageUrl ? (
                              <div className="rounded-xl bg-[#070617]/90 border border-emerald-400/30 p-2.5 flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQuickProofZoomUrl(order.proofImageUrl!)
                                  }
                                  className="shrink-0 rounded-lg overflow-hidden border border-white/15 cursor-zoom-in"
                                  title="Agrandir la preuve de paiement"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={order.proofImageUrl}
                                    alt="Preuve de paiement"
                                    className="w-20 h-14 object-cover"
                                  />
                                </button>
                                <div className="min-w-0 flex-1 text-[11px]">
                                  <p className="font-semibold text-emerald-300">
                                    Preuve de paiement reçue
                                  </p>
                                  <p className="text-[#A5A3C7] truncate">
                                    {order.proofFileName || 'Capture Binance'}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuickProofZoomUrl(order.proofImageUrl!)
                                    }
                                    className="mt-1 text-[#67E8F9] hover:underline font-semibold cursor-pointer"
                                  >
                                    Voir l&apos;image en grand
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="rounded-xl bg-[#070617]/70 border border-white/10 px-3 py-2 text-[11px] text-[#A5A3C7]">
                                En attente de la capture d&apos;écran du client...
                              </div>
                            )}

                            {/* Latest Client Message inside Order Card */}
                            {lastClientMsg && (
                              <div className="rounded-xl bg-[#161336]/90 border border-[#8B5CF6]/35 px-3 py-2 text-xs">
                                <p className="text-[10px] font-semibold text-[#C4B5FD] mb-0.5">
                                  Dernier message du client ({lastClientMsg.timestamp}) :
                                </p>
                                <p className="text-[#E2E0F5] line-clamp-2">
                                  {lastClientMsg.text}
                                </p>
                              </div>
                            )}

                            {/* Inline Quick Verify & Activate Form */}
                            {isQuickVerifying && !isActivated && (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  markOrderActivated(order.id, {
                                    login: quickVerifyLogin,
                                    secret: quickVerifySecret,
                                    guideText: quickVerifyGuide,
                                  });
                                  setQuickVerifyOrderId(null);
                                }}
                                className="rounded-2xl bg-[#070617] border border-emerald-400/45 p-3.5 space-y-2.5"
                              >
                                <p className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>
                                    Activer &amp; envoyer le code + guide au client
                                  </span>
                                </p>
                                <input
                                  type="text"
                                  value={quickVerifyLogin}
                                  onChange={(e) =>
                                    setQuickVerifyLogin(e.target.value)
                                  }
                                  placeholder="Code d'activation / Identifiant Xtream / URL..."
                                  required
                                  className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-emerald-400"
                                />
                                <input
                                  type="text"
                                  value={quickVerifySecret}
                                  onChange={(e) =>
                                    setQuickVerifySecret(e.target.value)
                                  }
                                  placeholder="Mot de passe / PIN (optionnel)"
                                  className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-emerald-400"
                                />
                                <textarea
                                  rows={3}
                                  value={quickVerifyGuide}
                                  onChange={(e) =>
                                    setQuickVerifyGuide(e.target.value)
                                  }
                                  placeholder="Guide d'installation / Description envoyée automatiquement au client..."
                                  className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-emerald-400"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="submit"
                                    className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#070617] font-bold py-2 px-3 text-xs cursor-pointer"
                                  >
                                    Confirmer &amp; Activer (12 Mois)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setQuickVerifyOrderId(null)}
                                    className="rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 px-3 py-2 text-xs text-[#C7C5E2] cursor-pointer"
                                  >
                                    Annuler
                                  </button>
                                </div>
                              </form>
                            )}
                          </div>

                          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openClientProofChat(order.id)}
                              className="flex-1 rounded-full bg-[#191442] hover:bg-[#231D5B] border border-[#8B5CF6]/50 py-2 px-3 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-[#C4B5FD]" />
                              <span>Preuve &amp; Chat</span>
                            </button>
                            {!isActivated && (
                              <button
                                type="button"
                                onClick={openQuickVerify}
                                className="flex-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 py-2 px-3 text-xs font-semibold text-emerald-200 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  {isQuickVerifying
                                    ? 'Fermer'
                                    : 'Vérifier & activer'}
                                </span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteOrder(order.id)}
                              title={`Supprimer la commande #${order.id}`}
                              className="rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 py-2 px-3 text-xs font-semibold text-rose-300 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Proof Lightbox Modal */}
                {quickProofZoomUrl && (
                  <div
                    onClick={() => setQuickProofZoomUrl(null)}
                    className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
                  >
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="relative max-w-3xl w-full rounded-2xl bg-[#0D0B24] border border-white/20 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">
                          Preuve de paiement
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuickProofZoomUrl(null)}
                          className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-xs text-white cursor-pointer"
                        >
                          Fermer
                        </button>
                      </div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={quickProofZoomUrl}
                        alt="Preuve agrandie"
                        className="w-full max-h-[75vh] object-contain rounded-xl bg-[#070617]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MODULE 4B: ACTIVATED CLIENT ACCOUNTS & ALERTS */}
            {effectiveModule === 'active-accounts' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0D0B24] border border-white/10 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: 'Tous les comptes' },
                      {
                        id: 'alerts',
                        label: `Avec problème (${openComplaints.length})`,
                      },
                      { id: 'active', label: 'Actifs (12 Mois)' },
                      { id: 'expired', label: 'Expirés' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          setAccountFilter(
                            f.id as 'all' | 'alerts' | 'active' | 'expired'
                          )
                        }
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                          accountFilter === f.id
                            ? 'nexora-btn-primary border-transparent text-white'
                            : 'bg-[#070617] border-white/15 text-[#A5A3C7] hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-[#A5A3C7]">
                    {clientAccounts.length} client(s) · {totalActivatedSubsCount}{' '}
                    abonnement(s)
                  </span>
                </div>

                {clientAccounts.length === 0 ? (
                  <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-8 text-center text-sm text-[#A5A3C7]">
                    Aucun compte client créé pour le moment. Les comptes sont créés automatiquement dès qu&apos;un client achète et paie un abonnement.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {clientAccounts.map((acc) => {
                      const accountOpenComplaints = openComplaints.filter(
                        (c) =>
                          c.clientEmail.trim().toLowerCase() ===
                          acc.email.trim().toLowerCase()
                      );

                      const visibleSubs = acc.subscriptions.filter((sub) => {
                        const expiresMs = new Date(sub.expiresAt).getTime();
                        const isExpired =
                          nowMs > 0 && Number.isFinite(expiresMs) && expiresMs <= nowMs;
                        const subAlerts = accountOpenComplaints.filter(
                          (c) => c.subscriptionId === sub.id
                        );
                        if (accountFilter === 'alerts') return subAlerts.length > 0;
                        if (accountFilter === 'active')
                          return sub.status === 'Actif' && !isExpired;
                        if (accountFilter === 'expired') return isExpired;
                        return true;
                      });

                      if (visibleSubs.length === 0 && accountFilter !== 'all') {
                        return null;
                      }

                      return (
                        <div
                          key={acc.email}
                          className={`rounded-3xl bg-[#0D0B24] border p-5 space-y-4 ${
                            accountOpenComplaints.length > 0
                              ? 'border-rose-500/50 shadow-[0_0_24px_rgba(244,63,94,0.12)]'
                              : 'border-white/10'
                          }`}
                        >
                          {/* Client Account Header */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/45 flex items-center justify-center">
                                <UserCheck className="w-5 h-5 text-[#C4B5FD]" />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-display font-bold text-base text-white">
                                    {acc.name}
                                  </h3>
                                  {accountOpenComplaints.length > 0 && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/50 text-[11px] font-bold text-rose-200 animate-pulse">
                                      <AlertTriangle className="w-3 h-3" />
                                      <span>
                                        {accountOpenComplaints.length} Problème(s) signalé(s)
                                      </span>
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[#A5A3C7]">
                                  {acc.email} · {acc.preferredNetwork}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {(() => {
                                const latestAccountOrder = orders.find(
                                  (o) =>
                                    o.customerEmail?.trim().toLowerCase() ===
                                    acc.email.trim().toLowerCase()
                                );
                                if (!latestAccountOrder) return null;
                                return (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openClientProofChat(latestAccountOrder.id)
                                    }
                                    className="rounded-full bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/35 border border-[#8B5CF6]/50 px-3.5 py-1.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <MessageSquare className="w-3.5 h-3.5 text-[#C4B5FD]" />
                                    <span>Preuve &amp; Chat</span>
                                  </button>
                                );
                              })()}
                              {accountOpenComplaints.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setActiveModule('complaints')}
                                  className="rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 px-3.5 py-1.5 text-xs font-semibold text-rose-200 cursor-pointer"
                                >
                                  Traiter l&apos;alerte →
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => deleteClientAccount(acc.email)}
                                title={`Supprimer le compte ${acc.email}`}
                                className="rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 px-3.5 py-1.5 text-xs font-semibold text-rose-300 inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Supprimer compte</span>
                              </button>
                            </div>
                          </div>

                          {/* Subscriptions of this client */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {(accountFilter === 'all'
                              ? acc.subscriptions
                              : visibleSubs
                            ).map((sub) => {
                              const expiresMs = new Date(sub.expiresAt).getTime();
                              const diffMs = nowMs ? expiresMs - nowMs : 0;
                              const isExpired =
                                nowMs > 0 &&
                                Number.isFinite(expiresMs) &&
                                diffMs <= 0;
                              const daysLeft =
                                nowMs > 0 && diffMs > 0
                                  ? Math.floor(diffMs / 86400000)
                                  : 0;
                              const hoursLeft =
                                nowMs > 0 && diffMs > 0
                                  ? Math.floor((diffMs % 86400000) / 3600000)
                                  : 0;
                              const subComplaints = accountOpenComplaints.filter(
                                (c) => c.subscriptionId === sub.id
                              );

                              return (
                                <div
                                  key={sub.id}
                                  className={`rounded-2xl bg-[#070617]/85 border p-4 space-y-2.5 ${
                                    subComplaints.length > 0
                                      ? 'border-rose-500/50'
                                      : 'border-white/10'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p className="font-display font-bold text-sm text-white">
                                        {sub.productName}
                                      </p>
                                      <p className="text-[11px] text-[#A5A3C7]">
                                        #{sub.orderId} · {sub.accountTypeLabel}
                                      </p>
                                    </div>
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                                        sub.status === 'En attente de validation'
                                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                                          : isExpired
                                            ? 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                                            : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                      }`}
                                    >
                                      {sub.status === 'En attente de validation'
                                        ? 'En attente'
                                        : isExpired
                                          ? 'Expiré'
                                          : 'Activé'}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                                    <div className="rounded-lg bg-[#0D0B24] px-2.5 py-1.5">
                                      <span className="text-[#A5A3C7] flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        Achat :
                                      </span>
                                      <span className="font-mono-tabular font-semibold text-white">
                                        {new Date(
                                          sub.purchasedAt
                                        ).toLocaleDateString('fr-FR')}
                                      </span>
                                    </div>
                                    <div className="rounded-lg bg-[#0D0B24] px-2.5 py-1.5">
                                      <span className="text-[#A5A3C7] flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        Reste :
                                      </span>
                                      <span
                                        className={`font-mono-tabular font-bold ${
                                          isExpired
                                            ? 'text-rose-300'
                                            : 'text-emerald-300'
                                        }`}
                                      >
                                        {sub.status === 'En attente de validation'
                                          ? 'À valider'
                                          : isExpired
                                            ? 'Expiré'
                                            : `${daysLeft}j ${hoursLeft}h`}
                                      </span>
                                    </div>
                                  </div>

                                  {sub.deliveredLogin && (
                                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-3 py-2 text-[11px] space-y-0.5 font-mono-tabular">
                                      <p className="text-emerald-200 truncate">
                                        <span className="text-[#A5A3C7]">Code / Login :</span>{' '}
                                        {sub.deliveredLogin}
                                      </p>
                                      {sub.deliveredSecret && (
                                        <p className="text-emerald-200 truncate">
                                          <span className="text-[#A5A3C7]">Pass / PIN :</span>{' '}
                                          {sub.deliveredSecret}
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  {editingSubKey === `${acc.email}__${sub.id}` && (
                                    <form
                                      onSubmit={(e) => {
                                        e.preventDefault();
                                        updateClientSubscriptionDelivery(
                                          acc.email,
                                          sub.id,
                                          {
                                            deliveredLogin: editSubLogin,
                                            deliveredSecret: editSubSecret,
                                            activationGuide: editSubGuide,
                                          }
                                        );
                                        setEditingSubKey(null);
                                      }}
                                      className="rounded-xl bg-[#0D0B24] border border-[#8B5CF6]/45 p-3 space-y-2"
                                    >
                                      <input
                                        type="text"
                                        value={editSubLogin}
                                        onChange={(e) => setEditSubLogin(e.target.value)}
                                        placeholder="Code / Identifiant..."
                                        className="w-full rounded-lg bg-[#070617] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                                      />
                                      <input
                                        type="text"
                                        value={editSubSecret}
                                        onChange={(e) => setEditSubSecret(e.target.value)}
                                        placeholder="Mot de passe / PIN..."
                                        className="w-full rounded-lg bg-[#070617] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                                      />
                                      <textarea
                                        rows={2}
                                        value={editSubGuide}
                                        onChange={(e) => setEditSubGuide(e.target.value)}
                                        placeholder="Guide d'installation..."
                                        className="w-full rounded-lg bg-[#070617] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                                      />
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="submit"
                                          className="nexora-btn-primary rounded-lg px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                                        >
                                          Enregistrer
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setEditingSubKey(null)}
                                          className="rounded-lg bg-white/5 px-3 py-1 text-[11px] text-[#A5A3C7] cursor-pointer"
                                        >
                                          Annuler
                                        </button>
                                      </div>
                                    </form>
                                  )}

                                  {subComplaints.length > 0 && (
                                    <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-3 py-2 text-[11px] text-rose-200 flex items-center justify-between gap-2">
                                      <span className="font-semibold truncate">
                                        ⚠ {subComplaints[0].category} :{' '}
                                        {subComplaints[0].subject}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setActiveModule('complaints')
                                        }
                                        className="underline font-bold shrink-0 cursor-pointer"
                                      >
                                        Ouvrir
                                      </button>
                                    </div>
                                  )}

                                  <div className="pt-2 border-t border-white/10 flex flex-wrap justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const key = `${acc.email}__${sub.id}`;
                                        if (editingSubKey === key) {
                                          setEditingSubKey(null);
                                          return;
                                        }
                                        setEditingSubKey(key);
                                        setEditSubLogin(sub.deliveredLogin ?? '');
                                        setEditSubSecret(sub.deliveredSecret ?? '');
                                        setEditSubGuide(sub.activationGuide ?? '');
                                      }}
                                      className="rounded-full bg-white/5 hover:bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold text-[#D1CFE8] inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Pencil className="w-3 h-3" />
                                      <span>Code &amp; Guide</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openClientProofChat(sub.orderId)
                                      }
                                      className="rounded-full bg-[#191442] hover:bg-[#231D5B] border border-[#8B5CF6]/45 px-3 py-1 text-[11px] font-semibold text-[#C4B5FD] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <MessageSquare className="w-3 h-3" />
                                      <span>Preuve &amp; Chat #{sub.orderId}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        deleteClientSubscription(acc.email, sub.id)
                                      }
                                      title="Supprimer cet abonnement"
                                      className="rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 px-3 py-1 text-[11px] font-semibold text-rose-300 inline-flex items-center gap-1 cursor-pointer ml-auto"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      <span>Supprimer</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* MODULE 4C: CLIENT COMPLAINTS & SUPPORT TICKETS */}
            {effectiveModule === 'complaints' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#0D0B24] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#C7C5E2]">
                    <span className="font-semibold text-white">
                      Réclamations automatiques depuis l&apos;Espace Client :
                    </span>{' '}
                    chaque problème envoyé par un abonné s&apos;affiche ici et signale son compte activé.
                  </div>
                  <span className="font-mono-tabular text-xs font-bold px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-200">
                    {openComplaints.length} ouverte(s) · {complaints.length}{' '}
                    total
                  </span>
                </div>

                {complaints.length === 0 ? (
                  <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-8 text-center text-sm text-[#A5A3C7]">
                    Aucune réclamation reçue pour le moment. Tout fonctionne normalement sur les comptes activés.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {complaints.map((rec: ClientComplaint) => (
                      <div
                        key={rec.id}
                        className={`rounded-3xl bg-[#0D0B24] border p-5 space-y-3.5 ${
                          rec.status === 'Résolu'
                            ? 'border-white/10'
                            : 'border-rose-500/45'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-tabular text-xs font-bold text-[#C4B5FD]">
                              {rec.id}
                            </span>
                            <span className="text-xs font-bold text-white">
                              {rec.clientName} ({rec.clientEmail})
                            </span>
                            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#C4B5FD]">
                              {rec.productName} · #{rec.orderId}
                            </span>
                            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200">
                              {rec.category}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono-tabular text-[#A5A3C7]">
                              {rec.createdAt}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                rec.status === 'Résolu'
                                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                  : rec.status === 'En cours'
                                    ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                                    : 'bg-rose-500/20 border-rose-400/45 text-rose-200'
                              }`}
                            >
                              {rec.status}
                            </span>
                          </div>
                        </div>

                        <div className="rounded-2xl bg-[#070617]/85 border border-white/10 p-4 space-y-1.5">
                          <p className="font-display font-bold text-sm text-white">
                            {rec.subject}
                          </p>
                          <p className="text-xs sm:text-sm text-[#D1CFE8] whitespace-pre-line leading-relaxed">
                            {rec.message}
                          </p>
                        </div>

                        {rec.adminReply && (
                          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-3.5 text-xs space-y-1">
                            <p className="font-bold text-emerald-300">
                              Réponse envoyée{' '}
                              {rec.repliedAt ? `(${rec.repliedAt})` : ''} :
                            </p>
                            <p className="text-white whitespace-pre-line">
                              {rec.adminReply}
                            </p>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                          <input
                            type="text"
                            value={replyDrafts[rec.id] ?? ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [rec.id]: e.target.value,
                              }))
                            }
                            placeholder="Écrire une réponse au client (nouveaux identifiants, solution...)..."
                            className="flex-1 rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                          />
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const draft = replyDrafts[rec.id] ?? '';
                                if (!draft.trim()) {
                                  updateComplaintStatus(rec.id, 'Résolu');
                                  return;
                                }
                                replyToComplaint(rec.id, draft, 'Résolu');
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [rec.id]: '',
                                }));
                              }}
                              className="rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 px-4 py-2 text-xs font-semibold text-emerald-200 cursor-pointer"
                            >
                              Répondre &amp; Résoudre
                            </button>

                            {rec.status === 'Nouveau' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateComplaintStatus(
                                    rec.id,
                                    'En cours' as ComplaintStatus
                                  )
                                }
                                className="rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 px-3 py-2 text-xs font-semibold text-cyan-200 cursor-pointer"
                              >
                                En cours
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setAccountFilter('alerts');
                                setActiveModule('active-accounts');
                              }}
                              className="rounded-full bg-white/8 hover:bg-white/15 border border-white/15 px-3 py-2 text-xs font-medium text-white cursor-pointer"
                            >
                              Voir compte
                            </button>

                            <button
                              type="button"
                              aria-label="Supprimer la réclamation"
                              onClick={() => deleteComplaint(rec.id)}
                              className="p-2 rounded-xl text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* MODULE 4G: CHATBOT INBOX & TELEGRAM FALLBACK LINK */}
            {effectiveModule === 'chatbot' && (
              <AdminChatbotWorkspace
                threads={chatbotThreads}
                telegramSupportInput={paymentConfig.telegramSupportInput ?? ''}
                telegramQrImageUrl={paymentConfig.telegramQrImageUrl ?? ''}
                onSaveTelegram={(value) =>
                  updatePaymentConfig({ telegramSupportInput: value })
                }
                onSaveTelegramQr={(url) =>
                  updatePaymentConfig({ telegramQrImageUrl: url })
                }
                onReplyThread={replyToChatbotThread}
                onUpdateStatus={markChatbotThreadStatus}
                onDeleteThread={deleteChatbotThread}
                onError={showToast}
              />
            )}

            {/* MODULE 4H: CHANGEMENT DES IMAGES (Vitrine 1280x720 & Boutique) */}
            {effectiveModule === 'images' && (
              <AdminImagesWorkspace
                siteName={paymentConfig.siteName || 'Maxxstram'}
                heroShowcaseImageUrl={paymentConfig.heroShowcaseImageUrl ?? ''}
                heroShowcaseFit={
                  paymentConfig.heroShowcaseFit === 'contain' ? 'contain' : 'cover'
                }
                products={products}
                onSaveHero={(updates) => updatePaymentConfig(updates)}
                onUpdateProductImage={(productId, nextUrl) =>
                  updateProduct(productId, { imageUrl: nextUrl })
                }
                onError={showToast}
              />
            )}

            {/* MODULE 5: PLATFORM SETTINGS (Standalone Module) */}
            {effectiveModule === 'settings' && (
              <div className="space-y-6">
                <SiteBrandSettingsEditor
                  key={`${paymentConfig.siteName}__${paymentConfig.siteTagline}__${paymentConfig.siteLogoUrl ?? ''}`}
                  paymentConfig={paymentConfig}
                  onSave={updatePaymentConfig}
                  onError={showToast}
                />

                <PaymentSettingsEditor
                  key={`${paymentConfig.binancePayId}__${paymentConfig.binanceAccountName}__${paymentConfig.trc20Address}__${paymentConfig.binanceQrImageUrl ?? ''}__${paymentConfig.trc20QrImageUrl ?? ''}`}
                  paymentConfig={paymentConfig}
                  onSave={updatePaymentConfig}
                  onReset={resetPaymentConfig}
                  onError={showToast}
                />

                <SupportInboxCard
                  messages={supportMessages}
                  onMarkRead={markSupportMessageRead}
                  onDelete={deleteSupportMessage}
                />

                <PromoCodesEditor
                  promoCodes={paymentConfig.promoCodes ?? DEFAULT_PROMO_CODES}
                  onSave={(nextCodes) =>
                    updatePaymentConfig({ promoCodes: nextCodes })
                  }
                  onError={showToast}
                />

                <AdminSeoGeoCard onNotify={showToast} />

                <AdminResetTestDataCard
                  onReset={resetTestDataAsync}
                  onNotify={showToast}
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function SiteBrandSettingsEditor({
  paymentConfig,
  onSave,
  onError,
}: {
  paymentConfig: PaymentConfig;
  onSave: (updates: Partial<PaymentConfig>) => void;
  onError: (msg: string) => void;
}) {
  const [siteName, setSiteName] = useState(paymentConfig.siteName || 'Maxxstram');
  const [siteTagline, setSiteTagline] = useState(
    paymentConfig.siteTagline || 'IPTV Store'
  );
  const [siteLogoUrl, setSiteLogoUrl] = useState(
    paymentConfig.siteLogoUrl ?? '/assets/aistudio/IMG-20261203-WA0016_1__8485a017.jpg'
  );

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onError('Veuillez sélectionner une image valide (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onError('Logo trop volumineux (max 2 Mo).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSiteLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = siteName.trim();
    if (!cleanName) {
      onError('Veuillez saisir le nom du site.');
      return;
    }
    onSave({
      siteName: cleanName,
      siteTagline: siteTagline.trim() || 'IPTV Store',
      siteLogoUrl: siteLogoUrl.trim(),
    });
  };

  const handleResetBrand = () => {
    const defaultLogo = '/assets/aistudio/IMG-20261203-WA0016_1__8485a017.jpg';
    setSiteName('Maxxstram');
    setSiteTagline('IPTV Store');
    setSiteLogoUrl(defaultLogo);
    onSave({
      siteName: 'Maxxstram',
      siteTagline: 'IPTV Store',
      siteLogoUrl: defaultLogo,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-[#0D0B24] border border-[#8B5CF6]/40 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
            <ImageIcon className="w-4 h-4" />
            <span>Identité &amp; Marque du Site</span>
          </div>
          <h2 className="mt-1 font-display font-bold text-lg sm:text-xl text-white">
            Nom du Site &amp; Logo Global
          </h2>
          <p className="mt-1 text-xs text-[#A5A3C7]">
            Le nom et le logo choisis s&apos;affichent automatiquement dans l&apos;en-tête, la recherche, le pied de page et l&apos;onglet navigateur.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetBrand}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-medium text-[#C7C5E2] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Par défaut</span>
        </button>
      </div>

      {/* Live Preview */}
      <div className="rounded-2xl bg-[#070617]/90 border border-white/12 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <NexoraMark size="lg" logoUrl={siteLogoUrl} />
          <div className="flex flex-col leading-none min-w-0">
            <span className="font-display font-extrabold text-xl tracking-[0.04em] text-white truncate">
              {siteName.trim() || 'Maxxstram'}
            </span>
            <span className="mt-1 text-[11px] font-medium tracking-[0.14em] text-[#A5A3C7] truncate">
              — {siteTagline.trim() || 'IPTV Store'} —
            </span>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-[#C4B5FD] bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 px-3 py-1 rounded-full">
          Aperçu en direct
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
            Nom du site *
          </label>
          <input
            type="text"
            required
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            placeholder="Ex : Maxxstram"
            className="w-full rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-sm font-semibold text-white placeholder:text-[#A5A3C7]/50 focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
            Sous-titre (sous le nom)
          </label>
          <input
            type="text"
            value={siteTagline}
            onChange={(e) => setSiteTagline(e.target.value)}
            placeholder="Ex : IPTV Store"
            className="w-full rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/50 focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
      </div>

      {/* Logo Upload or URL */}
      <div className="rounded-2xl bg-[#070617]/85 border border-white/12 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-semibold text-white flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-[#C4B5FD]" />
            <span>Logo du site (Upload image ou Lien URL)</span>
          </label>
          {siteLogoUrl.trim() && (
            <button
              type="button"
              onClick={() => setSiteLogoUrl('')}
              className="text-[11px] font-medium text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Supprimer le logo</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Link2 className="w-4 h-4 text-[#8B5CF6] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={siteLogoUrl.startsWith('data:') ? '' : siteLogoUrl}
              onChange={(e) => setSiteLogoUrl(e.target.value)}
              placeholder={
                siteLogoUrl.startsWith('data:')
                  ? 'Logo importé depuis votre appareil (ou collez un lien URL)'
                  : 'Collez le lien URL du logo (https://...)'
              }
              className="w-full rounded-xl bg-[#0D0B24] border border-white/15 pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <label className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/50 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors shrink-0 whitespace-nowrap">
            <Upload className="w-3.5 h-3.5 text-[#C4B5FD]" />
            <span>
              {siteLogoUrl.startsWith('data:')
                ? 'Changer le logo'
                : 'Importer un logo'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </label>
        </div>

        <p className="text-[11px] text-[#A5A3C7]">
          Si aucun logo personnalisé n&apos;est défini, l&apos;icône géométrique par défaut reste active.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="submit"
          className="w-full sm:w-auto nexora-btn-primary rounded-full px-6 py-3 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Enregistrer le nom &amp; le logo</span>
        </button>
      </div>
    </form>
  );
}

function PaymentSettingsEditor({
  paymentConfig,
  onSave,
  onReset,
  onError,
}: {
  paymentConfig: PaymentConfig;
  onSave: (updates: Partial<PaymentConfig>) => void;
  onReset: () => void;
  onError: (msg: string) => void;
}) {
  const [binancePayId, setBinancePayId] = useState(paymentConfig.binancePayId);
  const [binanceAccountName, setBinanceAccountName] = useState(
    paymentConfig.binanceAccountName
  );
  const [trc20Address, setTrc20Address] = useState(paymentConfig.trc20Address);
  const [binanceQrImageUrl, setBinanceQrImageUrl] = useState(
    paymentConfig.binanceQrImageUrl ?? ''
  );
  const [trc20QrImageUrl, setTrc20QrImageUrl] = useState(
    paymentConfig.trc20QrImageUrl ?? ''
  );

  const handleQrUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'binance' | 'trc20'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onError('Veuillez sélectionner une image (PNG, JPG ou WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onError('Image trop volumineuse (max 2 Mo).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (target === 'binance') {
        setBinanceQrImageUrl(result);
      } else {
        setTrc20QrImageUrl(result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!binancePayId.trim() || !trc20Address.trim()) {
      onError('Veuillez renseigner le Binance Pay ID et l’adresse de dépôt BEP20 (BSC).');
      return;
    }
    onSave({
      binancePayId: binancePayId.trim(),
      binanceAccountName: binanceAccountName.trim() || 'Tunisia_Dwn',
      trc20Address: trc20Address.trim(),
      binanceQrImageUrl: binanceQrImageUrl.trim(),
      trc20QrImageUrl: trc20QrImageUrl.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-[#0D0B24] border border-white/10 p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
            <Wallet className="w-4 h-4" />
            <span>Réception des paiements</span>
          </div>
          <h2 className="mt-1 font-display font-bold text-lg sm:text-xl text-white">
            Configuration Binance &amp; QR Code
          </h2>
          <p className="mt-1 text-xs text-[#A5A3C7]">
            Ces informations apparaissent sur la page Checkout pour recevoir les paiements clients.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-medium text-[#C7C5E2] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Réinitialiser</span>
        </button>
      </div>

      {/* Text payment details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
            Binance Pay ID *
          </label>
          <input
            type="text"
            required
            value={binancePayId}
            onChange={(e) => setBinancePayId(e.target.value)}
            placeholder="Ex : 492647840"
            className="w-full rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-sm font-mono-tabular text-white placeholder:text-[#A5A3C7]/50 focus:outline-none focus:border-[#F59E0B]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
            Nom du compte Binance
          </label>
          <input
            type="text"
            value={binanceAccountName}
            onChange={(e) => setBinanceAccountName(e.target.value)}
            placeholder="Ex : Tunisia_Dwn"
            className="w-full rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/50 focus:outline-none focus:border-[#F59E0B]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
            Adresse de dépôt $ (Réseau BEP20 / BSC) *
          </label>
          <input
            type="text"
            required
            value={trc20Address}
            onChange={(e) => setTrc20Address(e.target.value)}
            placeholder="Ex : 0xdf501c7200f2391ac91f0fc8c3b2f6b75b87f23a"
            className="w-full rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm font-mono-tabular text-emerald-300 placeholder:text-[#A5A3C7]/50 focus:outline-none focus:border-[#10B981]"
          />
        </div>
      </div>

      {/* QR Code Uploads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Binance Pay QR Code */}
        <div className="rounded-2xl bg-[#070617]/90 border border-[#F59E0B]/30 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B]">
              <QrCode className="w-4 h-4" />
              <span>QR Code Binance Pay</span>
            </span>
            {binanceQrImageUrl && (
              <button
                type="button"
                onClick={() => setBinanceQrImageUrl('')}
                className="text-[11px] text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Supprimer</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <BinanceQrCode
              variant="binance"
              size="sm"
              customQrUrl={binanceQrImageUrl}
            />
            <div className="flex-1 w-full space-y-2 text-center sm:text-left">
              <p className="text-xs text-[#C7C5E2] leading-relaxed">
                Importez votre capture QR Code Binance Pay afin que les clients puissent scanner directement.
              </p>
              <label className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/45 px-4 py-2 text-xs font-semibold text-[#F59E0B] cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {binanceQrImageUrl
                    ? 'Changer le QR Binance'
                    : 'Importer QR Binance'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleQrUpload(e, 'binance')}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* BEP20 (BSC) QR Code */}
        <div className="rounded-2xl bg-[#070617]/90 border border-[#10B981]/30 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <QrCode className="w-4 h-4" />
              <span>QR Code Dépôt BEP20 / BSC ($)</span>
            </span>
            {trc20QrImageUrl && (
              <button
                type="button"
                onClick={() => setTrc20QrImageUrl('')}
                className="text-[11px] text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Supprimer</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <BinanceQrCode
              variant="trc20"
              size="sm"
              customQrUrl={trc20QrImageUrl}
            />
            <div className="flex-1 w-full space-y-2 text-center sm:text-left">
              <p className="text-xs text-[#C7C5E2] leading-relaxed">
                Importez votre QR Code de dépôt BNB Smart Chain (BEP20) pour recevoir vos paiements en $.
              </p>
              <label className="inline-flex items-center justify-center gap-2 rounded-full bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/45 px-4 py-2 text-xs font-semibold text-emerald-300 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {trc20QrImageUrl
                    ? 'Changer le QR BEP20'
                    : 'Importer QR BEP20'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleQrUpload(e, 'trc20')}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
        <button
          type="submit"
          className="w-full sm:w-auto nexora-btn-primary rounded-full px-6 py-3 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Enregistrer la configuration</span>
        </button>
      </div>
    </form>
  );
}

function PromoCodesEditor({
  promoCodes,
  onSave,
  onError,
}: {
  promoCodes: PromoCodeRule[];
  onSave: (nextCodes: PromoCodeRule[]) => void;
  onError: (msg: string) => void;
}) {
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState('10');

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newCode.trim().toUpperCase();
    const pct = Math.round(Number(newDiscount));
    if (!cleanCode || cleanCode.length < 3) {
      onError('Saisissez un code promo valide (min. 3 caractères).');
      return;
    }
    if (!Number.isFinite(pct) || pct < 1 || pct > 90) {
      onError('La réduction doit être comprise entre 1% et 90%.');
      return;
    }
    const exists = promoCodes.some(
      (r) => r.code.trim().toUpperCase() === cleanCode
    );
    const updated = exists
      ? promoCodes.map((r) =>
          r.code.trim().toUpperCase() === cleanCode
            ? { ...r, discountPercent: pct, active: true }
            : r
        )
      : [{ code: cleanCode, discountPercent: pct, active: true }, ...promoCodes];
    onSave(updated);
    setNewCode('');
  };

  const handleToggle = (code: string) => {
    onSave(
      promoCodes.map((r) =>
        r.code === code ? { ...r, active: !r.active } : r
      )
    );
  };

  const handleDelete = (code: string) => {
    onSave(promoCodes.filter((r) => r.code !== code));
  };

  return (
    <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
            <Sparkles className="w-4 h-4" />
            <span>Codes Promo Dynamiques (Panier &amp; Checkout)</span>
          </div>
          <h2 className="mt-1 font-display font-bold text-lg text-white">
            Promotions Boutique ({promoCodes.filter((p) => p.active).length} actifs)
          </h2>
          <p className="mt-0.5 text-xs text-[#A5A3C7]">
            Tout code ajouté ou désactivé ici s&apos;applique instantanément dans le Panier et sur la page Checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSave(DEFAULT_PROMO_CODES)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-medium text-[#C7C5E2] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Par défaut</span>
        </button>
      </div>

      <form
        onSubmit={handleAddPromo}
        className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
      >
        <input
          type="text"
          value={newCode}
          onChange={(e) => setNewCode(e.target.value.toUpperCase())}
          placeholder="Nouveau code (ex : PROMO15)"
          className="flex-1 rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm font-mono-tabular uppercase text-white placeholder:text-[#A5A3C7]/55 focus:outline-none focus:border-[#8B5CF6]"
        />
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={90}
            value={newDiscount}
            onChange={(e) => setNewDiscount(e.target.value)}
            aria-label="Pourcentage de remise"
            className="w-24 rounded-xl bg-[#070617] border border-white/15 px-3 py-2.5 text-xs sm:text-sm font-mono-tabular text-white focus:outline-none focus:border-[#8B5CF6]"
          />
          <span className="text-xs font-bold text-[#A5A3C7]">%</span>
          <button
            type="submit"
            className="nexora-btn-primary rounded-xl px-4 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        {promoCodes.map((rule) => (
          <div
            key={rule.code}
            className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${
              rule.active
                ? 'bg-[#070617] border-[#8B5CF6]/40'
                : 'bg-[#070617]/50 border-white/10 opacity-65'
            }`}
          >
            <div className="min-w-0">
              <span className="font-mono-tabular font-bold text-white block truncate">
                {rule.code}
              </span>
              <span className="text-emerald-300 font-semibold font-mono-tabular">
                -{rule.discountPercent}%
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleToggle(rule.code)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold border cursor-pointer ${
                  rule.active
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                    : 'bg-white/5 border-white/15 text-[#A5A3C7]'
                }`}
              >
                {rule.active ? 'Actif' : 'Inactif'}
              </button>
              <button
                type="button"
                aria-label={`Supprimer ${rule.code}`}
                onClick={() => handleDelete(rule.code)}
                className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/15 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminResetTestDataCard({
  onReset,
  onNotify,
}: {
  onReset: () => Promise<{
    ok: boolean;
    error?: string;
    cleared?: Record<string, number>;
  }>;
  onNotify: (msg: string) => void;
}) {
  const [confirmInput, setConfirmInput] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [lastResult, setLastResult] = useState<Record<string, number> | null>(
    null
  );

  const canReset = confirmInput.trim().toUpperCase() === 'RESET' && !isResetting;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canReset) {
      onNotify('Tapez RESET pour confirmer la réinitialisation.');
      return;
    }

    setIsResetting(true);
    const result = await onReset();
    setIsResetting(false);

    if (!result.ok) {
      onNotify(result.error || 'Échec de la réinitialisation.');
      return;
    }

    setConfirmInput('');
    setLastResult(result.cleared ?? {});
    onNotify(
      'Base de données et caches réinitialisés avec succès. Site prêt pour la production.'
    );
  };

  return (
    <div className="rounded-3xl bg-[#0D0B24] border border-rose-500/30 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 border border-rose-400/30 px-3 py-1 text-[11px] font-semibold text-rose-300">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Zone de Réinitialisation (Reset Production)</span>
          </div>
          <h2 className="mt-2 font-display font-bold text-lg text-white">
            Effacer toutes les données de test (MongoDB &amp; Caches)
          </h2>
          <p className="text-xs text-[#A5A3C7] mt-1 max-w-2xl">
            Utilisez cette option après vos tests clients pour remettre la
            plateforme à zéro avant ou après le lancement officiel. Cette action
            est irréversible.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="rounded-2xl bg-[#070617] border border-rose-500/20 p-4 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-rose-300">
            <Trash2 className="w-4 h-4" />
            <span>Données supprimées définitivement :</span>
          </div>
          <ul className="space-y-1 text-[#C5C3E6] list-disc list-inside">
            <li>Preuves, Chat &amp; Comptes / Commandes &amp; Preuves</li>
            <li>Comptes clients inscrits &amp; Comptes Activés</li>
            <li>Réclamations clients &amp; messages support</li>
            <li>Historiques Live Chat visiteurs</li>
            <li>Audience &amp; Trafic en Direct (visiteurs à 0)</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-[#070617] border border-emerald-500/20 p-4 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-emerald-300">
            <CheckCircle2 className="w-4 h-4" />
            <span>Paramètres conservés intacts :</span>
          </div>
          <ul className="space-y-1 text-[#C5C3E6] list-disc list-inside">
            <li>Abonnements publiés (catalogue &amp; guides)</li>
            <li>Nom, Logo, Image d&apos;accueil &amp; Visuels</li>
            <li>Configuration Binance Pay, BEP20 &amp; QR Codes</li>
            <li>Codes Promo dynamiques &amp; Lien Telegram</li>
            <li>Paramètres SEO / GEO &amp; FAQs Chatbot</li>
          </ul>
        </div>
      </div>

      {lastResult && (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-3.5 text-xs text-emerald-200 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            Réinitialisation effectuée :
          </span>
          <span className="font-mono-tabular">
            Commandes: {lastResult.orders ?? 0} · Comptes:{' '}
            {lastResult.clientAccounts ?? 0} · Réclamations:{' '}
            {lastResult.complaints ?? 0} · Chats:{' '}
            {lastResult.chatbotThreads ?? 0} · Support:{' '}
            {lastResult.supportMessages ?? 0} · Visites:{' '}
            {(lastResult.analyticsDays ?? 0) + (lastResult.analyticsRecent ?? 0)}
          </span>
        </div>
      )}

      <form
        onSubmit={handleReset}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
      >
        <input
          type="text"
          value={confirmInput}
          onChange={(e) => setConfirmInput(e.target.value)}
          placeholder="Tapez RESET pour confirmer"
          aria-label="Confirmation RESET"
          className="flex-1 rounded-xl bg-[#070617] border border-rose-500/30 px-3.5 py-2.5 text-xs sm:text-sm font-mono-tabular uppercase text-white placeholder:text-[#A5A3C7]/55 focus:outline-none focus:border-rose-400"
        />
        <button
          type="submit"
          disabled={!canReset}
          className={`rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition shrink-0 ${
            canReset
              ? 'bg-rose-600 hover:bg-rose-500 text-white cursor-pointer shadow-lg shadow-rose-950/40'
              : 'bg-rose-950/40 border border-rose-500/20 text-rose-300/45 cursor-not-allowed'
          }`}
        >
          {isResetting ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <RotateCcw className="w-4 h-4" />
          )}
          <span>
            {isResetting
              ? 'Réinitialisation...'
              : 'Reset — Effacer les données de test'}
          </span>
        </button>
      </form>
    </div>
  );
}

function SupportInboxCard({
  messages,
  onMarkRead,
  onDelete,
}: {
  messages: SupportContactMessage[];
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { paymentConfig } = useStore();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  return (
    <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
            <Send className="w-4 h-4" />
            <span>Boîte de réception Support</span>
          </div>
          <h2 className="mt-1 font-display font-bold text-lg text-white">
            Messages clients reçus ({messages.length})
          </h2>
        </div>
      </div>

      {messages.length === 0 ? (
        <p className="rounded-2xl bg-[#070617] border border-white/10 p-4 text-xs text-[#A5A3C7]">
          Aucun message reçu pour le moment.
        </p>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-2xl bg-[#070617] border border-white/10 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-display font-bold text-sm text-white">
                    {msg.name}
                  </span>
                  <span className="ml-2 text-xs text-[#A5A3C7]">
                    ({msg.email})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono-tabular text-[#A5A3C7]">
                    {msg.createdAt}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      msg.status === 'Traité'
                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                    }`}
                  >
                    {msg.status}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#E2E0F5] whitespace-pre-line leading-relaxed">
                {msg.message}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {msg.status !== 'Traité' && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(msg.id)}
                    className="rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 px-3 py-1 text-[11px] font-semibold text-emerald-300 cursor-pointer"
                  >
                    Marquer comme traité
                  </button>
                )}
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent(`Réponse Support ${brandName}`)}`}
                  className="rounded-full bg-white/5 hover:bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-medium text-white"
                >
                  Répondre par Email
                </a>
                <button
                  type="button"
                  onClick={() => onDelete(msg.id)}
                  className="rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/30 px-3 py-1 text-[11px] font-medium text-rose-300 cursor-pointer ml-auto"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminChatbotWorkspace({
  threads,
  telegramSupportInput,
  telegramQrImageUrl,
  onSaveTelegram,
  onSaveTelegramQr,
  onReplyThread,
  onUpdateStatus,
  onDeleteThread,
  onError,
}: {
  threads: ChatbotThread[];
  telegramSupportInput: string;
  telegramQrImageUrl: string;
  onSaveTelegram: (value: string) => void;
  onSaveTelegramQr: (url: string) => void;
  onReplyThread: (threadId: string, text: string) => void;
  onUpdateStatus: (threadId: string, status: ChatbotThreadStatus) => void;
  onDeleteThread: (threadId: string) => void;
  onError: (msg: string) => void;
}) {
  const [telegramDraftOverride, setTelegramDraftOverride] = useState<
    string | null
  >(null);
  const telegramDraft = telegramDraftOverride ?? telegramSupportInput ?? '';
  const [qrDecoding, setQrDecoding] = useState(false);
  const [qrDecodedNotice, setQrDecodedNotice] = useState<string | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    threads[0]?.id ?? ''
  );
  const [filterMode, setFilterMode] = useState<
    'all' | 'unread' | 'Répondu' | 'Résolu'
  >('all');
  const [replyText, setReplyText] = useState('');

  const sortedThreads = useMemo(() => {
    const filtered = threads.filter((th) => {
      if (filterMode === 'unread') return th.unreadForAdmin;
      if (filterMode === 'Répondu') return th.status === 'Répondu';
      if (filterMode === 'Résolu') return th.status === 'Résolu';
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (a.unreadForAdmin !== b.unreadForAdmin) {
        return a.unreadForAdmin ? -1 : 1;
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [threads, filterMode]);

  const activeThread =
    sortedThreads.find((th) => th.id === selectedThreadId) ??
    threads.find((th) => th.id === selectedThreadId) ??
    sortedThreads[0] ??
    null;

  const previewHref = useMemo(
    () => normalizeTelegramHref(telegramDraft),
    [telegramDraft]
  );

  const handleSaveTelegramSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = telegramDraft.trim();
    if (!clean) {
      onError('Veuillez saisir un lien Telegram ou un numéro de téléphone.');
      return;
    }
    onSaveTelegram(clean);
    setTelegramDraftOverride(null);
    setQrDecodedNotice(null);
  };

  const handleTelegramQrUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setQrDecoding(true);
    setQrDecodedNotice(null);
    const objectUrl = URL.createObjectURL(file);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image load failed'));
        el.src = objectUrl;
      });

      const jsQR = (await import('jsqr')).default;
      const tryDecodeAtMaxDim = (maxDim: number): string | null => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const result = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        return result?.data?.trim() || null;
      };

      let decodedText =
        tryDecodeAtMaxDim(1200) ??
        tryDecodeAtMaxDim(720) ??
        tryDecodeAtMaxDim(480);

      if (!decodedText && typeof window !== 'undefined' && 'BarcodeDetector' in window) {
        try {
          const Detector = (
            window as unknown as {
              BarcodeDetector: new (opts: { formats: string[] }) => {
                detect: (src: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
              };
            }
          ).BarcodeDetector;
          const detector = new Detector({ formats: ['qr_code'] });
          const barcodes = await detector.detect(img);
          decodedText = barcodes[0]?.rawValue?.trim() || null;
        } catch {
          // Ignore BarcodeDetector fallback errors
        }
      }

      if (!decodedText) {
        onError(
          'Impossible de lire un QR Code dans cette image. Utilisez une image plus nette du QR Code Telegram.'
        );
        return;
      }

      const normalizedHref = normalizeTelegramHref(decodedText);

      // Also save a clean compressed preview of the QR Code image for Admin & Live Chat
      const qrScale = Math.min(1, 720 / Math.max(img.width, img.height));
      const qrW = Math.max(1, Math.round(img.width * qrScale));
      const qrH = Math.max(1, Math.round(img.height * qrScale));
      const qrCanvas = document.createElement('canvas');
      qrCanvas.width = qrW;
      qrCanvas.height = qrH;
      const qrCtx = qrCanvas.getContext('2d');
      let qrDataUrl = '';
      if (qrCtx) {
        qrCtx.drawImage(img, 0, 0, qrW, qrH);
        qrDataUrl = qrCanvas.toDataURL('image/png');
      }

      setTelegramDraftOverride(normalizedHref);
      onSaveTelegram(normalizedHref);
      if (qrDataUrl) {
        onSaveTelegramQr(qrDataUrl);
      }
      setQrDecodedNotice(normalizedHref);
    } catch {
      onError('Erreur lors de la lecture du fichier QR Code.');
    } finally {
      URL.revokeObjectURL(objectUrl);
      setQrDecoding(false);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    onReplyThread(activeThread.id, replyText);
    setReplyText('');
  };

  const unreadCount = threads.filter((th) => th.unreadForAdmin).length;

  return (
    <div className="space-y-6">
      {/* Telegram Link or Phone Config Card */}
      <form
        onSubmit={handleSaveTelegramSubmit}
        className="rounded-3xl bg-[#0D0B24] border border-[#229ED9]/40 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#7DD3FC]">
              <Send className="w-4 h-4" />
              <span>Bouton Telegram dans le Chatbot</span>
            </div>
            <h2 className="mt-1 font-display font-bold text-lg sm:text-xl text-white">
              Lien ou Numéro Telegram de l&apos;Admin
            </h2>
            <p className="mt-1 text-xs text-[#A5A3C7]">
              Les visiteurs peuvent cliquer sur le bouton Telegram directement dans le Chatbot s&apos;ils n&apos;ont pas encore reçu de réponse ici. Saisissez soit un lien Telegram, un @pseudo, soit votre numéro de téléphone.
            </p>
          </div>

          <a
            href={previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#229ED9]/20 hover:bg-[#229ED9]/30 border border-[#229ED9]/45 px-3.5 py-2 text-xs font-semibold text-[#7DD3FC] transition-colors shrink-0"
          >
            <span>Tester le lien</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Link2 className="w-4 h-4 text-[#229ED9] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={telegramDraft}
              onChange={(e) => setTelegramDraftOverride(e.target.value)}
              placeholder="Ex : https://t.me/Maxstram  ou  @Maxstram  ou  +216 55 123 456"
              className="w-full rounded-xl bg-[#070617] border border-white/15 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/55 focus:outline-none focus:border-[#229ED9]"
            />
          </div>
          <button
            type="submit"
            className="nexora-btn-primary rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>Enregistrer Telegram</span>
          </button>
        </div>

        <p className="text-[11px] text-[#A5A3C7]">
          Lien actif généré dans le Chatbot :{' '}
          <span className="font-mono-tabular text-[#7DD3FC] break-all">
            {previewHref}
          </span>
        </p>

        {/* Telegram QR Code Upload & Preview (saved in Admin & displayed in Live Chat) */}
        <div className="rounded-2xl bg-[#070617]/80 border border-[#229ED9]/30 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            {telegramQrImageUrl ? (
              <a
                href={previewHref}
                target="_blank"
                rel="noopener noreferrer"
                title="Ouvrir le compte Telegram"
                className="w-16 h-16 rounded-xl bg-white p-1 border border-[#229ED9]/45 overflow-hidden shrink-0 shadow-md hover:scale-105 transition-transform"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={telegramQrImageUrl}
                  alt="QR Code Telegram"
                  className="w-full h-full object-contain rounded-lg"
                />
              </a>
            ) : (
              <div className="w-16 h-16 rounded-xl bg-[#229ED9]/15 border border-[#229ED9]/35 flex items-center justify-center shrink-0">
                <QrCode className="w-6 h-6 text-[#7DD3FC]" />
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-white">
                QR Code Telegram officiel (affiché dans le Chatbot)
              </p>
              <p className="text-[11px] text-[#A5A3C7] mt-0.5">
                Déposez l&apos;image de votre QR Code Telegram : le lien du compte est extrait automatiquement et le QR Code est enregistré pour apparaître dans le Chatbot (les visiteurs peuvent scanner ou cliquer pour ouvrir le compte directement).
              </p>
              {qrDecodedNotice && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    QR Code décodé &amp; activé → {qrDecodedNotice}
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#229ED9]/15 hover:bg-[#229ED9]/25 border border-[#229ED9]/45 px-4 py-2 text-xs font-semibold text-[#7DD3FC] transition-colors cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{qrDecoding ? 'Lecture du QR...' : 'Changer le QR Code'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleTelegramQrUpload}
                disabled={qrDecoding}
                className="sr-only"
              />
            </label>
            {telegramQrImageUrl && (
              <button
                type="button"
                onClick={() => onSaveTelegramQr('')}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/35 px-3 py-2 text-xs font-medium text-[#A5A3C7] hover:text-rose-300 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Retirer</span>
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Live Chatbot Conversations Inbox & Reply Workspace */}
      <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-white">
              Conversations Chatbot en direct ({threads.length})
            </h2>
            <p className="text-xs text-[#A5A3C7] mt-0.5">
              Chaque message envoyé par un visiteur dans le Chatbot apparaît ici en temps réel pour y répondre.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `Tous (${threads.length})` },
                { id: 'unread', label: `Non lus (${unreadCount})` },
                { id: 'Répondu', label: 'Répondus' },
                { id: 'Résolu', label: 'Résolus' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  filterMode === tab.id
                    ? 'bg-[#8B5CF6]/25 border-[#8B5CF6] text-white'
                    : 'bg-[#070617] border-white/12 text-[#A5A3C7] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {sortedThreads.length === 0 ? (
          <div className="rounded-2xl bg-[#070617] border border-white/10 p-8 text-center space-y-2">
            <MessageCircle className="w-8 h-8 text-[#8B5CF6] mx-auto opacity-80" />
            <p className="font-display font-bold text-sm text-white">
              Aucune conversation Chatbot pour ce filtre
            </p>
            <p className="text-xs text-[#A5A3C7] max-w-md mx-auto">
              Dès qu&apos;un visiteur ouvre le Chatbot sur la boutique et envoie un message, sa conversation s&apos;affichera ici pour que vous puissiez lui répondre directement.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Conversations List */}
            <div className="lg:col-span-5 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {sortedThreads.map((th) => {
                const isSelected = activeThread?.id === th.id;
                const lastMsg = th.messages[th.messages.length - 1];
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setSelectedThreadId(th.id)}
                    className={`w-full rounded-2xl p-3.5 text-left border transition-all cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-[#191442] border-[#8B5CF6]'
                        : th.unreadForAdmin
                          ? 'bg-[#070617] border-rose-500/45 hover:border-rose-400'
                          : 'bg-[#070617] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-white truncate">
                        {th.visitorName}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                          th.unreadForAdmin
                            ? 'bg-rose-500/20 border-rose-400/45 text-rose-200'
                            : th.status === 'Résolu'
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                        }`}
                      >
                        {th.unreadForAdmin ? 'Nouveau' : th.status}
                      </span>
                    </div>

                    {th.visitorContact && (
                      <p className="text-[11px] text-[#C4B5FD] truncate">
                        {th.visitorContact}
                      </p>
                    )}

                    <p className="text-xs text-[#C7C5E2] line-clamp-2">
                      {lastMsg
                        ? `${lastMsg.sender === 'admin' ? 'Vous : ' : ''}${lastMsg.text}`
                        : 'Nouvelle conversation'}
                    </p>

                    <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[#A5A3C7]">
                      <span>{th.id}</span>
                      <span>{th.updatedAt}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Conversation Thread */}
            {activeThread && (
              <div className="lg:col-span-7 rounded-2xl bg-[#070617] border border-white/12 flex flex-col h-[540px] overflow-hidden">
                {/* Thread Header */}
                <div className="px-4 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#0D0B24]/80">
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-white truncate">
                      {activeThread.visitorName}
                    </p>
                    <p className="text-[11px] text-[#A5A3C7] truncate">
                      {activeThread.visitorContact || activeThread.id} ·{' '}
                      {activeThread.messages.length} message(s)
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {activeThread.status !== 'Résolu' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(activeThread.id, 'Résolu')}
                        className="rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 cursor-pointer"
                      >
                        Marquer résolu
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteThread(activeThread.id)}
                      aria-label="Supprimer la conversation"
                      className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/30 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Messages History */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {activeThread.messages.map((msg) => {
                    const isAdmin = msg.sender === 'admin';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isAdmin ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                            isAdmin
                              ? 'rounded-tr-sm bg-gradient-to-br from-[#8B5CF6] to-[#3B82F6] text-white'
                              : 'rounded-tl-sm bg-[#161336] border border-white/12 text-[#E2E0F5]'
                          }`}
                        >
                          <p className="text-[10px] font-semibold opacity-80 mb-1">
                            {isAdmin ? 'Admin (Vous)' : activeThread.visitorName} ·{' '}
                            {msg.timestamp}
                          </p>
                          <p className="whitespace-pre-line">{msg.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Replies + Composer */}
                <div className="p-3.5 border-t border-white/10 bg-[#0D0B24]/90 space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Bonjour ! Comment puis-je vous aider ?',
                      'Votre commande est bien en cours de vérification.',
                      'Vous pouvez finaliser avec nous sur Telegram directement.',
                    ].map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => setReplyText(quick)}
                        className="rounded-full bg-white/5 hover:bg-white/10 border border-white/12 px-2.5 py-1 text-[11px] text-[#C7C5E2] hover:text-white cursor-pointer"
                      >
                        {quick}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleSendReply} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Répondre directement dans le Chatbot du visiteur..."
                      className="flex-1 rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim()}
                      className="nexora-btn-primary disabled:opacity-45 disabled:cursor-not-allowed rounded-xl px-4 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Répondre</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Smart Auto-Reply Knowledge Base (100+ Q&As in MongoDB) */}
      <ChatbotFaqManagerCard onNotify={onError} />
    </div>
  );
}

const CHATBOT_FAQ_CATEGORIES = [
  'Paiement & Binance',
  'Prix & Offres',
  'Livraison & Activation',
  'Appareils & Installation',
  'Support & Garantie',
  'Accueil & Général',
] as const;

function ChatbotFaqManagerCard({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [faqs, setFaqs] = useState<ChatbotFaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [newQuestion, setNewQuestion] = useState('');
  const [newKeywords, setNewKeywords] = useState('');
  const [newCategory, setNewCategory] = useState<string>(
    CHATBOT_FAQ_CATEGORIES[0]
  );
  const [newAnswer, setNewAnswer] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuestion, setEditQuestion] = useState('');
  const [editVariantsText, setEditVariantsText] = useState('');
  const [editKeywords, setEditKeywords] = useState('');
  const [editCategory, setEditCategory] = useState<string>(
    CHATBOT_FAQ_CATEGORIES[0]
  );
  const [editAnswer, setEditAnswer] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/chat/faqs', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: { ok?: boolean; faqs?: ChatbotFaqItem[] }) => {
        if (active && data.ok && Array.isArray(data.faqs)) {
          setFaqs(data.faqs);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faqs.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q)) ||
        (item.questionVariants ?? []).some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [faqs, searchQuery, selectedCategory]);

  const activeCount = useMemo(
    () => faqs.filter((f) => f.active).length,
    [faqs]
  );

  const totalVariantsCount = useMemo(
    () =>
      faqs.reduce(
        (sum, f) => sum + (f.questionVariants?.length ?? 0),
        0
      ),
    [faqs]
  );

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) {
      onNotify('Veuillez saisir la question et la réponse automatique.');
      return;
    }
    setSavingNew(true);
    try {
      const parsedKeywords = newKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await fetch('/api/chat/faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newCategory,
          question: newQuestion.trim(),
          keywords:
            parsedKeywords.length > 0 ? parsedKeywords : [newQuestion.trim()],
          answer: newAnswer.trim(),
          active: true,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; faq?: ChatbotFaqItem };
      if (res.ok && data.ok && data.faq) {
        setFaqs((prev) => [data.faq!, ...prev]);
        setNewQuestion('');
        setNewKeywords('');
        setNewAnswer('');
        onNotify('Question / Réponse automatique ajoutée');
      } else {
        onNotify('Erreur lors de l’ajout');
      }
    } catch {
      onNotify('Erreur réseau MongoDB');
    } finally {
      setSavingNew(false);
    }
  };

  const handleToggleActive = async (faq: ChatbotFaqItem) => {
    const nextActive = !faq.active;
    setFaqs((prev) =>
      prev.map((f) => (f.id === faq.id ? { ...f, active: nextActive } : f))
    );
    await fetch(`/api/chat/faqs/${encodeURIComponent(faq.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: nextActive }),
    }).catch(() => undefined);
    onNotify(nextActive ? 'Réponse auto activée' : 'Réponse auto désactivée');
  };

  const startEdit = (faq: ChatbotFaqItem) => {
    setEditingId(faq.id);
    setEditQuestion(faq.question);
    setEditVariantsText((faq.questionVariants ?? []).join('\n'));
    setEditKeywords(faq.keywords.join(', '));
    setEditCategory(faq.category);
    setEditAnswer(faq.answer);
  };

  const handleSaveEdit = async (faqId: string) => {
    if (!editQuestion.trim() || !editAnswer.trim()) {
      onNotify('Question et réponse obligatoires.');
      return;
    }
    const parsedKeywords = editKeywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    const parsedVariants = editVariantsText
      .split('\n')
      .map((v) => v.trim())
      .filter(Boolean);

    const updates: Partial<ChatbotFaqItem> = {
      question: editQuestion.trim(),
      questionVariants: parsedVariants,
      keywords:
        parsedKeywords.length > 0 ? parsedKeywords : [editQuestion.trim()],
      category: editCategory,
      answer: editAnswer.trim(),
    };

    setFaqs((prev) =>
      prev.map((f) => (f.id === faqId ? { ...f, ...updates } : f))
    );
    setEditingId(null);

    await fetch(`/api/chat/faqs/${encodeURIComponent(faqId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).catch(() => undefined);
    onNotify('Réponse automatique mise à jour dans MongoDB');
  };

  const handleDeleteFaq = async (faqId: string) => {
    setFaqs((prev) => prev.filter((f) => f.id !== faqId));
    await fetch(`/api/chat/faqs/${encodeURIComponent(faqId)}`, {
      method: 'DELETE',
    }).catch(() => undefined);
    onNotify('Question / Réponse supprimée de MongoDB');
  };

  return (
    <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
            <Sparkles className="w-4 h-4" />
            <span>Réponses Automatiques Intelligentes (Détection par Mots-Clés)</span>
          </div>
          <h2 className="mt-1 font-display font-bold text-lg sm:text-xl text-white">
            Base de Connaissances Chatbot ({activeCount} / {faqs.length} réponses · {totalVariantsCount} variantes de questions)
          </h2>
          <p className="text-xs text-[#A5A3C7] mt-0.5">
            Lorsqu&apos;un visiteur pose une question (même formulée différemment, en FR, EN, AR ou Tunisien), le système détecte les mots-clés et répond automatiquement instantanément.
          </p>
        </div>
      </div>

      {/* Add new FAQ form */}
      <form
        onSubmit={handleAddFaq}
        className="rounded-2xl bg-[#070617] border border-[#8B5CF6]/30 p-4 space-y-3"
      >
        <p className="text-xs font-bold text-white flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5 text-[#8B5CF6]" />
          <span>Ajouter une nouvelle Question / Réponse automatique</span>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Question (ex: Comment payer par Binance ?)"
            className="md:col-span-2 rounded-xl bg-[#0D0B24] border border-white/15 px-3.5 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-[#8B5CF6]"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="rounded-xl bg-[#0D0B24] border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
          >
            {CHATBOT_FAQ_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <input
          type="text"
          value={newKeywords}
          onChange={(e) => setNewKeywords(e.target.value)}
          placeholder="Mots-clés séparés par virgule (ex: payer, binance, how to pay, kifech nkhalles, دفع)"
          className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3.5 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-[#8B5CF6]"
        />
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
          <textarea
            rows={2}
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
            placeholder="Réponse automatique envoyée au client (astuce : {brand} et {telegram} sont remplacés automatiquement)"
            className="flex-1 rounded-xl bg-[#0D0B24] border border-white/15 px-3.5 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-[#8B5CF6]"
          />
          <button
            type="submit"
            disabled={savingNew}
            className="nexora-btn-primary rounded-xl px-4 py-2.5 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{savingNew ? 'Ajout...' : 'Ajouter Q&R'}</span>
          </button>
        </div>
      </form>

      {/* Search & Category filters */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#7674A0] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par question, mot-clé ou réponse..."
            className="w-full rounded-xl bg-[#070617] border border-white/15 pl-9 pr-3.5 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
        >
          <option value="all">Toutes les catégories ({faqs.length})</option>
          {CHATBOT_FAQ_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* FAQ list */}
      {loading ? (
        <p className="text-xs text-[#A5A3C7] py-4">
          Chargement de la base de connaissances depuis MongoDB...
        </p>
      ) : filteredFaqs.length === 0 ? (
        <p className="text-xs text-[#A5A3C7] py-4">
          Aucune question trouvée pour cette recherche.
        </p>
      ) : (
        <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
          {filteredFaqs.map((faq) => {
            const isEditing = editingId === faq.id;
            return (
              <div
                key={faq.id}
                className={`rounded-2xl p-3.5 border space-y-2 ${
                  faq.active
                    ? 'bg-[#070617] border-white/12'
                    : 'bg-[#070617]/50 border-white/5 opacity-65'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={editQuestion}
                        onChange={(e) => setEditQuestion(e.target.value)}
                        className="md:col-span-2 rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-1.5 text-xs text-white"
                      />
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-1.5 text-xs text-white"
                      >
                        {CHATBOT_FAQ_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      value={editKeywords}
                      onChange={(e) => setEditKeywords(e.target.value)}
                      placeholder="Mots-clés séparés par virgule"
                      className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-1.5 text-xs text-[#C4B5FD]"
                    />
                    <textarea
                      rows={3}
                      value={editVariantsText}
                      onChange={(e) => setEditVariantsText(e.target.value)}
                      placeholder="10 façons de poser la question (1 par ligne)"
                      className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-1.5 text-xs text-[#A5A3C7]"
                    />
                    <textarea
                      rows={2}
                      value={editAnswer}
                      onChange={(e) => setEditAnswer(e.target.value)}
                      className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-1.5 text-xs text-white"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(faq.id)}
                        className="nexora-btn-primary rounded-xl px-3 py-1.5 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Enregistrer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 px-3 py-1.5 text-xs text-[#C7C5E2] cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#C4B5FD]">
                            {faq.category}
                          </span>
                          <p className="font-display font-bold text-xs sm:text-sm text-white">
                            {faq.question}
                          </p>
                        </div>
                        <p className="text-xs text-[#D6D4EE] leading-relaxed">
                          {faq.answer}
                        </p>
                        <p className="text-[11px] text-[#7674A0]">
                          {(faq.questionVariants?.length ?? 0) > 0
                            ? `${faq.questionVariants!.length} variantes · `
                            : ''}
                          Mots-clés : {faq.keywords.join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(faq)}
                          className={`rounded-xl px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
                            faq.active
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : 'bg-white/5 border-white/10 text-[#9B99BC]'
                          }`}
                        >
                          {faq.active ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(faq)}
                          title="Modifier"
                          className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[#C7C5E2] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFaq(faq.id)}
                          title="Supprimer"
                          className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const SHOWCASE_EXACT_WIDTH = 1280;
const SHOWCASE_EXACT_HEIGHT = 720;
const PRODUCT_EXACT_WIDTH = 960;
const PRODUCT_EXACT_HEIGHT = 600;
const DEFAULT_TRUST_SHOWCASE_PATH =
  '/assets/aistudio/IMG-20261203-WA0017_1__2f258f13.jpg';

function normalizeImageFileToExactCanvas(
  file: File,
  targetW: number,
  targetH: number,
  fitMode: 'cover' | 'contain'
): Promise<{ dataUrl: string; sourceWidth: number; sourceHeight: number }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const sourceWidth = img.naturalWidth || targetW;
        const sourceHeight = img.naturalHeight || targetH;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }

        ctx.fillStyle = '#070617';
        ctx.fillRect(0, 0, targetW, targetH);

        if (fitMode === 'contain') {
          const coverScale = Math.max(targetW / sourceWidth, targetH / sourceHeight);
          const bgW = sourceWidth * coverScale;
          const bgH = sourceHeight * coverScale;
          ctx.save();
          ctx.filter = 'blur(26px) saturate(1.4)';
          ctx.globalAlpha = 0.42;
          ctx.drawImage(img, (targetW - bgW) / 2, (targetH - bgH) / 2, bgW, bgH);
          ctx.restore();

          const containScale = Math.min(targetW / sourceWidth, targetH / sourceHeight);
          const fgW = sourceWidth * containScale;
          const fgH = sourceHeight * containScale;
          ctx.drawImage(img, (targetW - fgW) / 2, (targetH - fgH) / 2, fgW, fgH);
        } else {
          const coverScale = Math.max(targetW / sourceWidth, targetH / sourceHeight);
          const drawW = sourceWidth * coverScale;
          const drawH = sourceHeight * coverScale;
          ctx.drawImage(img, (targetW - drawW) / 2, (targetH - drawH) / 2, drawW, drawH);
        }

        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        URL.revokeObjectURL(objectUrl);
        resolve({ dataUrl, sourceWidth, sourceHeight });
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Impossible de lire le fichier image sélectionné.'));
    };
    img.src = objectUrl;
  });
}

function AdminImagesWorkspace({
  siteName,
  heroShowcaseImageUrl,
  heroShowcaseFit,
  products,
  onSaveHero,
  onUpdateProductImage,
  onError,
}: {
  siteName: string;
  heroShowcaseImageUrl: string;
  heroShowcaseFit: 'cover' | 'contain';
  products: Product[];
  onSaveHero: (updates: Partial<PaymentConfig>) => void;
  onUpdateProductImage: (productId: string, nextImageUrl: string) => void;
  onError: (msg: string) => void;
}) {
  const [heroUrlOverride, setHeroUrlOverride] = useState<string | null>(null);
  const [heroFitOverride, setHeroFitOverride] = useState<
    'cover' | 'contain' | null
  >(null);
  const [failedPreviewSrc, setFailedPreviewSrc] = useState<string>('');
  const [sourceDimsNote, setSourceDimsNote] = useState<string>('');
  const [isProcessingHero, setIsProcessingHero] = useState(false);

  const [productDrafts, setProductDrafts] = useState<Record<string, string>>({});
  const [processingProductId, setProcessingProductId] = useState<string | null>(
    null
  );

  const heroUrl = (heroUrlOverride ?? heroShowcaseImageUrl ?? '').trim();
  const heroFit = heroFitOverride ?? heroShowcaseFit;
  const hasCustomPreview = Boolean(heroUrl) && failedPreviewSrc !== heroUrl;

  const handleHeroFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onError('Veuillez sélectionner un fichier image valide (PNG, JPG ou WebP).');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      onError('Image trop volumineuse (max 12 Mo).');
      return;
    }
    setIsProcessingHero(true);
    try {
      const { dataUrl, sourceWidth, sourceHeight } =
        await normalizeImageFileToExactCanvas(
          file,
          SHOWCASE_EXACT_WIDTH,
          SHOWCASE_EXACT_HEIGHT,
          heroFit
        );
      setFailedPreviewSrc('');
      setHeroUrlOverride(dataUrl);
      setSourceDimsNote(
        `Source ${sourceWidth}×${sourceHeight} px → Verrouillée exactement à ${SHOWCASE_EXACT_WIDTH}×${SHOWCASE_EXACT_HEIGHT} px`
      );
      onSaveHero({
        heroShowcaseImageUrl: dataUrl,
        heroShowcaseFit: heroFit,
      });
    } catch {
      onError('Impossible de traiter cette image. Vérifiez le format du fichier.');
    } finally {
      setIsProcessingHero(false);
    }
  };

  const handleSaveHeroForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveHero({
      heroShowcaseImageUrl: heroUrl,
      heroShowcaseFit: heroFit,
    });
    setHeroUrlOverride(null);
    setHeroFitOverride(null);
  };

  const handleResetHeroToDefault = () => {
    setHeroUrlOverride('');
    setHeroFitOverride('cover');
    setFailedPreviewSrc('');
    setSourceDimsNote('');
    onSaveHero({
      heroShowcaseImageUrl: '',
      heroShowcaseFit: 'cover',
    });
  };

  const handleProductFileUpload = async (
    productId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onError('Veuillez sélectionner un fichier image valide (PNG, JPG ou WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onError('Image trop volumineuse (max 10 Mo).');
      return;
    }
    setProcessingProductId(productId);
    try {
      const { dataUrl } = await normalizeImageFileToExactCanvas(
        file,
        PRODUCT_EXACT_WIDTH,
        PRODUCT_EXACT_HEIGHT,
        'cover'
      );
      setProductDrafts((prev) => ({ ...prev, [productId]: dataUrl }));
      onUpdateProductImage(productId, dataUrl);
    } catch {
      onError('Impossible de traiter l’image du produit.');
    } finally {
      setProcessingProductId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Homepage Showcase Image Manager (Locked 1280x720) */}
      <form
        onSubmit={handleSaveHeroForm}
        className="rounded-3xl nexora-glass border border-[#8B5CF6]/45 p-5 sm:p-7 space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#67E8F9]">
              <ImageIcon className="w-4 h-4" />
              <span>Visuel Principal de la Page d&apos;Accueil</span>
            </div>
            <h2 className="mt-1 font-display font-bold text-lg sm:text-xl text-white">
              Image Vitrine — Taille Exacte Verrouillée ({SHOWCASE_EXACT_WIDTH} ×{' '}
              {SHOWCASE_EXACT_HEIGHT} px)
            </h2>
            <p className="mt-1 text-xs text-[#A5A3C7] max-w-2xl">
              Remplacez cette image à tout moment par upload depuis votre appareil ou par lien URL. Même si votre image est plus grande ou plus petite, elle est automatiquement ajustée et verrouillée exactement aux mêmes dimensions ({SHOWCASE_EXACT_WIDTH}×{SHOWCASE_EXACT_HEIGHT} px) dans l&apos;Admin et sur le site public.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tabular text-[11px] font-bold text-[#C4B5FD] bg-[#8B5CF6]/18 border border-[#8B5CF6]/40 px-3 py-1.5 rounded-full">
              {SHOWCASE_EXACT_WIDTH} × {SHOWCASE_EXACT_HEIGHT} px
            </span>
            {heroUrl && (
              <button
                type="button"
                onClick={handleResetHeroToDefault}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 px-3 py-1.5 text-[11px] font-medium text-[#C7C5E2] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Image par défaut</span>
              </button>
            )}
          </div>
        </div>

        {/* Locked Aspect Frame Admin Preview (Exact 1280:720 Ratio) */}
        <div className="rounded-2xl bg-[#070617]/90 border border-white/10 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A5A3C7]">
            <span className="font-semibold text-white">
              Aperçu exact (gabarit verrouillé identique au site)
            </span>
            <span className="font-mono-tabular text-[#67E8F9]">
              {sourceDimsNote || 'Ratio verrouillé 1280:720 (16:9) · Zéro dépassement'}
            </span>
          </div>

          <div className="relative w-full max-w-[640px] mx-auto">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-r from-[#8B5CF6]/22 via-[#10B981]/14 to-[#3B82F6]/22 blur-2xl"
            />
            <div className="relative w-full aspect-[1280/720] rounded-3xl overflow-hidden bg-[#070617] border border-[#8B5CF6]/45 shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_36px_rgba(139,92,246,0.16)] flex items-center justify-center">
              {hasCustomPreview ? (
                <>
                  {heroFit === 'contain' && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={heroUrl}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover scale-115 blur-xl opacity-45 saturate-150 pointer-events-none"
                    />
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroUrl}
                    alt="Aperçu visuel principal verrouillé 1280x720"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      setFailedPreviewSrc(heroUrl);
                      onError('Le lien image saisi ne peut pas être chargé.');
                    }}
                    className={`relative w-full h-full select-none ${
                      heroFit === 'contain'
                        ? 'object-contain p-2 drop-shadow-[0_12px_28px_rgba(0,0,0,0.85)]'
                        : 'object-cover object-center'
                    }`}
                  />
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={DEFAULT_TRUST_SHOWCASE_PATH}
                  alt="Visuel principal par défaut (1280x720)"
                  className="w-full h-full object-cover object-center select-none"
                />
              )}
            </div>
          </div>
        </div>

        {/* Upload / URL Controls & Fit Mode */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-6">
            <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
              Lien URL de la nouvelle image
            </label>
            <div className="relative">
              <Link2 className="w-4 h-4 text-[#8B5CF6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={heroUrl.startsWith('data:') ? '' : heroUrl}
                onChange={(e) => {
                  setFailedPreviewSrc('');
                  setSourceDimsNote('');
                  setHeroUrlOverride(e.target.value);
                }}
                placeholder={
                  heroUrl.startsWith('data:')
                    ? 'Image importée depuis votre appareil (verrouillée 1280×720)'
                    : 'Collez un lien image (https://...)'
                }
                className="w-full rounded-xl bg-[#070617] border border-white/15 pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
              Cadrage dans la fenêtre
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#070617] border border-white/15 p-1">
              <button
                type="button"
                onClick={() => setHeroFitOverride('cover')}
                className={`rounded-lg py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  heroFit === 'cover'
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-[#A5A3C7] hover:text-white'
                }`}
              >
                Remplir (Cover)
              </button>
              <button
                type="button"
                onClick={() => setHeroFitOverride('contain')}
                className={`rounded-lg py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  heroFit === 'contain'
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-[#A5A3C7] hover:text-white'
                }`}
              >
                Entière (Contain)
              </button>
            </div>
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <label className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/55 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors whitespace-nowrap">
              <Upload className="w-4 h-4 text-[#C4B5FD]" />
              <span>
                {isProcessingHero ? 'Ajustement...' : 'Importer une image'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleHeroFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <p className="text-[11px] text-[#A5A3C7]">
            Toute image importée est redimensionnée avec précision sur gabarit{' '}
            <span className="font-mono-tabular text-white font-semibold">
              {SHOWCASE_EXACT_WIDTH}×{SHOWCASE_EXACT_HEIGHT} px
            </span>{' '}
            pour conserver l&apos;harmonie exacte du design.
          </p>
          <button
            type="submit"
            className="nexora-btn-primary rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Enregistrer sur le site</span>
          </button>
        </div>
      </form>

      {/* Secondary: Storefront Product Card Images (Locked 16:10 Ratio) */}
      <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-lg text-white">
              Images des Abonnements Boutique ({products.length})
            </h3>
            <p className="text-xs text-[#A5A3C7] mt-0.5">
              Chaque visuel d&apos;offre est verrouillé au format exact 16:10 ({PRODUCT_EXACT_WIDTH}×{PRODUCT_EXACT_HEIGHT} px) pour un rendu uniforme.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((product) => {
            const draftValue =
              productDrafts[product.id] ?? product.imageUrl ?? '';
            return (
              <div
                key={product.id}
                className="rounded-2xl bg-[#070617] border border-white/12 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-bold text-sm text-white truncate">
                    {product.name}
                  </p>
                  <span className="font-mono-tabular text-[10px] text-[#A5A3C7] shrink-0">
                    16:10
                  </span>
                </div>

                {/* Locked 16:10 Product Visual Box */}
                <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#0D0B24]">
                  <BrandArtwork
                    brand={product.brand}
                    variant="card"
                    imageUrl={draftValue.trim() || undefined}
                    customTitle={product.name}
                    customAccent={product.customAccent}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draftValue.startsWith('data:') ? '' : draftValue}
                    onChange={(e) =>
                      setProductDrafts((prev) => ({
                        ...prev,
                        [product.id]: e.target.value,
                      }))
                    }
                    placeholder={
                      draftValue.startsWith('data:')
                        ? 'Image locale verrouillée (960×600)'
                        : 'Lien URL (https://...)'
                    }
                    className="flex-1 min-w-0 rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/55 focus:outline-none focus:border-[#8B5CF6]"
                  />

                  <label className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/50 px-3 py-2 text-[11px] font-semibold text-white cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#C4B5FD]" />
                    <span>
                      {processingProductId === product.id ? '...' : 'Upload'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleProductFileUpload(product.id, e)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  {draftValue.trim() ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProductDrafts((prev) => ({
                          ...prev,
                          [product.id]: '',
                        }));
                        onUpdateProductImage(product.id, '');
                      }}
                      className="text-[11px] font-medium text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Par défaut</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#A5A3C7]">
                      Visuel {siteName} par défaut
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProductImage(product.id, draftValue.trim())
                    }
                    className="rounded-full bg-white/10 hover:bg-[#8B5CF6]/35 border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3 h-3" />
                    <span>Appliquer</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface AnalyticsBucketCount {
  uniqueVisitors: number;
  visits: number;
}

interface AnalyticsBarPoint {
  key: string;
  label: string;
  uniqueVisitors: number;
  visits: number;
}

interface AnalyticsRecentEntry {
  id: string;
  path: string;
  timestamp: string;
  dayKey: string;
  isNewDailyVisitor: boolean;
}

interface VisitorAnalyticsResponse {
  selectedDay: string;
  selectedMonth: string;
  selectedYear: string;
  day: AnalyticsBucketCount;
  month: AnalyticsBucketCount;
  year: AnalyticsBucketCount;
  allTime: AnalyticsBucketCount;
  availableYears: string[];
  last14Days: AnalyticsBarPoint[];
  monthsOfYear: AnalyticsBarPoint[];
  yearsBreakdown: AnalyticsBarPoint[];
  recentEntries: AnalyticsRecentEntry[];
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function AdminVisitorAnalyticsCard() {
  const [todayIso, setTodayIso] = useState<string>('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [chartScope, setChartScope] = useState<'day' | 'month' | 'year'>('day');
  const [analytics, setAnalytics] = useState<VisitorAnalyticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  React.useEffect(() => {
    let cancelled = false;
    const localToday = getLocalTodayIso();
    const effDay = selectedDay || localToday;
    const effMonth = selectedMonth || localToday.slice(0, 7);
    const effYear = selectedYear || localToday.slice(0, 4);
    const params = new URLSearchParams({
      day: effDay,
      month: effMonth,
      year: effYear,
    });

    fetch(`/api/analytics/visit?${params.toString()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: VisitorAnalyticsResponse | null) => {
        if (!cancelled && payload) {
          setAnalytics(payload);
          setTodayIso((prev) => prev || localToday);
          setSelectedDay((prev) => prev || payload.selectedDay);
          setSelectedMonth((prev) => prev || payload.selectedMonth);
          setSelectedYear((prev) => prev || payload.selectedYear);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDay, selectedMonth, selectedYear, refreshTick]);

  // Automatic 30s live polling while Admin tab is visible on Tableau de bord
  React.useEffect(() => {
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setRefreshTick((n) => n + 1);
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const dayStats = analytics?.day ?? { uniqueVisitors: 0, visits: 0 };
  const monthStats = analytics?.month ?? { uniqueVisitors: 0, visits: 0 };
  const yearStats = analytics?.year ?? { uniqueVisitors: 0, visits: 0 };
  const allTimeStats = analytics?.allTime ?? { uniqueVisitors: 0, visits: 0 };

  const activeSeries: AnalyticsBarPoint[] =
    chartScope === 'day'
      ? (analytics?.last14Days ?? [])
      : chartScope === 'month'
        ? (analytics?.monthsOfYear ?? [])
        : (analytics?.yearsBreakdown ?? []);

  const maxBarValue = Math.max(
    1,
    ...activeSeries.map((pt) => pt.uniqueVisitors)
  );

  const availableYears =
    analytics?.availableYears && analytics.availableYears.length > 0
      ? analytics.availableYears
      : [selectedYear];

  return (
    <div className="rounded-3xl nexora-glass border border-[#8B5CF6]/40 p-5 sm:p-6 space-y-6">
      {/* Section Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#67E8F9]">
            <Globe className="w-4 h-4" />
            <span>Audience &amp; Trafic en Direct</span>
          </div>
          <h2 className="mt-1 font-display font-bold text-lg sm:text-xl text-white">
            Compteur de Visiteurs — Par Jour, Mois et Année
          </h2>
          <p className="mt-0.5 text-xs text-[#A5A3C7]">
            Chaque personne qui ouvre le site est comptée automatiquement dès l&apos;arrivée, même sans effectuer aucune action.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-full bg-[#070617] border border-white/12 px-3.5 py-1.5 text-xs text-[#C7C5E2]">
            Total global :{' '}
            <span className="font-mono-tabular font-bold text-white">
              {allTimeStats.uniqueVisitors}
            </span>{' '}
            personne(s) ·{' '}
            <span className="font-mono-tabular text-[#A5A3C7]">
              {allTimeStats.visits} entrées
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setRefreshTick((n) => n + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* 3 Primary Breakdown Cards: Day, Month, Year */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* BY DAY */}
        <div className="rounded-2xl bg-[#070617]/90 border border-[#06B6DA]/40 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#67E8F9] flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>Par Jour</span>
            </span>
            {selectedDay !== todayIso && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDay(todayIso);
                  setSelectedMonth(todayIso.slice(0, 7));
                  setSelectedYear(todayIso.slice(0, 4));
                }}
                className="text-[11px] font-semibold text-[#67E8F9] hover:underline cursor-pointer"
              >
                Aujourd&apos;hui
              </button>
            )}
          </div>

          <div className="flex items-baseline gap-2">
            <span className="font-mono-tabular font-extrabold text-3xl sm:text-4xl text-white">
              {dayStats.uniqueVisitors}
            </span>
            <span className="text-xs text-[#A5A3C7]">
              visiteur{dayStats.uniqueVisitors > 1 ? 's' : ''} unique{dayStats.uniqueVisitors > 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
            <span className="text-[11px] font-mono-tabular text-[#A5A3C7]">
              {dayStats.visits} entrée{dayStats.visits > 1 ? 's' : ''} ce jour
            </span>
            <input
              type="date"
              aria-label="Sélectionner le jour"
              value={selectedDay}
              onChange={(e) => {
                if (!e.target.value) return;
                setSelectedDay(e.target.value);
                setSelectedMonth(e.target.value.slice(0, 7));
                setSelectedYear(e.target.value.slice(0, 4));
              }}
              className="rounded-lg bg-[#0D0B24] border border-white/15 px-2 py-1 text-[11px] font-mono-tabular text-white focus:outline-none focus:border-[#06B6DA]"
            />
          </div>
        </div>

        {/* BY MONTH */}
        <div className="rounded-2xl bg-[#070617]/90 border border-[#8B5CF6]/45 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#C4B5FD] flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" />
              <span>Par Mois</span>
            </span>
            <span className="text-[11px] font-mono-tabular text-[#A5A3C7]">
              {selectedMonth}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="font-mono-tabular font-extrabold text-3xl sm:text-4xl text-white">
              {monthStats.uniqueVisitors}
            </span>
            <span className="text-xs text-[#A5A3C7]">
              visiteur{monthStats.uniqueVisitors > 1 ? 's' : ''} unique{monthStats.uniqueVisitors > 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
            <span className="text-[11px] font-mono-tabular text-[#A5A3C7]">
              {monthStats.visits} entrée{monthStats.visits > 1 ? 's' : ''} ce mois
            </span>
            <input
              type="month"
              aria-label="Sélectionner le mois"
              value={selectedMonth}
              onChange={(e) => {
                if (!e.target.value) return;
                setSelectedMonth(e.target.value);
                setSelectedYear(e.target.value.slice(0, 4));
              }}
              className="rounded-lg bg-[#0D0B24] border border-white/15 px-2 py-1 text-[11px] font-mono-tabular text-white focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>

        {/* BY YEAR */}
        <div className="rounded-2xl bg-[#070617]/90 border border-emerald-400/40 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>Par Année</span>
            </span>
            <span className="text-[11px] font-mono-tabular text-[#A5A3C7]">
              Année {selectedYear}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="font-mono-tabular font-extrabold text-3xl sm:text-4xl text-white">
              {yearStats.uniqueVisitors}
            </span>
            <span className="text-xs text-[#A5A3C7]">
              visiteur{yearStats.uniqueVisitors > 1 ? 's' : ''} unique{yearStats.uniqueVisitors > 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
            <span className="text-[11px] font-mono-tabular text-[#A5A3C7]">
              {yearStats.visits} entrée{yearStats.visits > 1 ? 's' : ''} cette année
            </span>
            <select
              aria-label="Sélectionner l'année"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="rounded-lg bg-[#0D0B24] border border-white/15 px-2.5 py-1 text-[11px] font-mono-tabular text-white focus:outline-none focus:border-emerald-400"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Interactive Timeline Chart + Recent Storefront Entries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Bar Chart */}
        <div className="lg:col-span-8 rounded-2xl bg-[#070617]/85 border border-white/10 p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display font-bold text-sm text-white">
              Évolution des visiteurs uniques
            </p>
            <div className="flex items-center gap-1 rounded-full bg-[#0D0B24] border border-white/12 p-1">
              {(
                [
                  { id: 'day', label: '14 Jours' },
                  { id: 'month', label: `12 Mois (${selectedYear})` },
                  { id: 'year', label: 'Par Année' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChartScope(tab.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    chartScope === tab.id
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#A5A3C7] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2 items-end h-40 pt-4" style={{ gridTemplateColumns: `repeat(${Math.max(1, activeSeries.length)}, minmax(0, 1fr))` }}>
            {activeSeries.map((pt) => {
              const heightPct =
                pt.uniqueVisitors > 0
                  ? Math.max(14, Math.round((pt.uniqueVisitors / maxBarValue) * 100))
                  : 4;
              const isHighlighted =
                (chartScope === 'day' && pt.key === selectedDay) ||
                (chartScope === 'month' && pt.key === selectedMonth) ||
                (chartScope === 'year' && pt.key === selectedYear);

              return (
                <button
                  key={pt.key}
                  type="button"
                  title={`${pt.key} : ${pt.uniqueVisitors} visiteur(s) unique(s) (${pt.visits} entrées)`}
                  onClick={() => {
                    if (chartScope === 'day') {
                      setSelectedDay(pt.key);
                      setSelectedMonth(pt.key.slice(0, 7));
                      setSelectedYear(pt.key.slice(0, 4));
                    } else if (chartScope === 'month') {
                      setSelectedMonth(pt.key);
                      setSelectedYear(pt.key.slice(0, 4));
                    } else {
                      setSelectedYear(pt.key);
                    }
                  }}
                  className="group flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer"
                >
                  <span className="font-mono-tabular text-[10px] font-semibold text-[#C7C5E2] group-hover:text-white">
                    {pt.uniqueVisitors}
                  </span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg transition-all ${
                        pt.uniqueVisitors === 0
                          ? 'bg-white/10'
                          : isHighlighted
                            ? 'bg-gradient-to-t from-[#06B6DA] to-[#8B5CF6] shadow-[0_0_14px_rgba(6,182,218,0.5)]'
                            : 'bg-gradient-to-t from-[#8B5CF6]/55 to-[#6366F1]/85 group-hover:from-[#8B5CF6] group-hover:to-[#06B6DA]'
                      }`}
                    />
                  </div>
                  <span
                    className={`font-mono-tabular text-[10px] truncate max-w-full ${
                      isHighlighted ? 'text-[#67E8F9] font-bold' : 'text-[#A5A3C7]'
                    }`}
                  >
                    {pt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Passive Entries Log */}
        <div className="lg:col-span-4 rounded-2xl bg-[#070617]/85 border border-white/10 p-4 sm:p-5 flex flex-col space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display font-bold text-sm text-white">
              Dernières visites reçues
            </p>
            <span className="text-[10px] font-mono-tabular text-[#67E8F9]">
              Auto · Sans action
            </span>
          </div>

          {!analytics || analytics.recentEntries.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center py-6">
              <p className="text-xs text-[#A5A3C7]">
                Aucune visite enregistrée pour le moment. Dès qu&apos;un visiteur ouvre le site, son entrée apparaît ici instantanément.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
              {analytics.recentEntries.slice(0, 8).map((entry) => {
                const timeLabel = new Date(entry.timestamp).toLocaleTimeString(
                  'fr-FR',
                  { hour: '2-digit', minute: '2-digit', second: '2-digit' }
                );
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl bg-[#0D0B24] border border-white/8 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-mono-tabular text-white truncate">
                        {entry.path}
                      </p>
                      <p className="text-[10px] text-[#A5A3C7]">
                        {entry.dayKey} · {timeLabel}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                        entry.isNewDailyVisitor
                          ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                          : 'bg-white/5 border-white/12 text-[#C7C5E2]'
                      }`}
                    >
                      {entry.isNewDailyVisitor ? 'Nouveau' : 'Visite'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminSeoGeoCard({ onNotify }: { onNotify: (msg: string) => void }) {
  const [defaultTitle, setDefaultTitle] = useState('');
  const [defaultDescription, setDefaultDescription] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [geoSummary, setGeoSummary] = useState('');
  const [googleSiteVerification, setGoogleSiteVerification] = useState('');
  const [bingSiteVerification, setBingSiteVerification] = useState('');
  const [loadingSeo, setLoadingSeo] = useState(true);
  const [savingSeo, setSavingSeo] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/seo', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: {
        ok?: boolean;
        config?: {
          defaultTitle?: string;
          defaultDescription?: string;
          keywords?: string[];
          geoSummary?: string;
          googleSiteVerification?: string;
          bingSiteVerification?: string;
        };
      }) => {
        if (active && data.ok && data.config) {
          setDefaultTitle(data.config.defaultTitle ?? '');
          setDefaultDescription(data.config.defaultDescription ?? '');
          setKeywordsText((data.config.keywords ?? []).join(', '));
          setGeoSummary(data.config.geoSummary ?? '');
          setGoogleSiteVerification(data.config.googleSiteVerification ?? '');
          setBingSiteVerification(data.config.bingSiteVerification ?? '');
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoadingSeo(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveSeoConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSeo(true);
    try {
      const keywords = keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      const res = await fetch('/api/seo', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          defaultTitle,
          defaultDescription,
          keywords,
          geoSummary,
          googleSiteVerification,
          bingSiteVerification,
        }),
      });
      if (res.ok) {
        onNotify('Configuration SEO / GEO / AEO enregistrée dans MongoDB');
      } else {
        onNotify('Erreur lors de la sauvegarde SEO');
      }
    } catch {
      onNotify('Erreur réseau MongoDB');
    } finally {
      setSavingSeo(false);
    }
  };
  const endpoints = [
    {
      label: 'robots.txt (Google, Bing, Social & Bots IA)',
      href: '/robots.txt',
      badge: 'Actif',
      desc: 'Autorise Googlebot, Bing, Facebook, WhatsApp, Telegram, GPTBot, OAI-SearchBot, PerplexityBot et ClaudeBot tout en protégeant /admin et /compte.',
    },
    {
      label: 'sitemap.xml (Plan du site dynamique)',
      href: '/sitemap.xml',
      badge: 'SEO',
      desc: 'Indexe automatiquement l’accueil, /boutique, /comparatif, /guide et chaque fiche /produit/[slug] avec leurs visuels.',
    },
    {
      label: 'Comparatif 12 Mois (/comparatif)',
      href: '/comparatif',
      badge: 'AEO Cluster',
      desc: 'Page pilier comparative des 9 abonnements (10 $ à 26 $), meilleurs choix par usage, matrice interactive et FAQ.',
    },
    {
      label: 'Guide d’installation & Compatibilité (/guide)',
      href: '/guide',
      badge: 'HowTo / AEO',
      desc: 'Tutoriel Xtream Codes / M3U, Smart TV, FireStick, Mi Box et workflow Binance Pay + validation 24h max.',
    },
    {
      label: 'llms.txt & llms-full.txt (Optimisation GEO / IA)',
      href: '/llms.txt',
      badge: 'GEO IA',
      desc: 'Fournit aux moteurs IA (ChatGPT Search, Perplexity, Gemini, Claude) le tableau comparatif exact, prix en $, guides d’installation et FAQ AEO.',
    },
    {
      label: 'catalog.json (Flux structuré JSON pour agents IA)',
      href: '/catalog.json',
      badge: 'AEO / GEO',
      desc: 'Expose le catalogue complet (9 offres, options 1 ou 2 écrans, étapes d’activation et FAQ) au format JSON normalisé.',
    },
    {
      label: 'Carte OpenGraph 1200×630 (Facebook / WhatsApp / X)',
      href: '/opengraph-image',
      badge: 'Social',
      desc: 'Génère un visuel HD automatique pour chaque partage sur Facebook, WhatsApp, Telegram et X.',
    },
  ];

  return (
    <div className="rounded-3xl bg-[#0D0B24] border border-[#06B6DA]/35 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#67E8F9]">
            <Globe className="w-4 h-4" />
            <span>Référencement Google (SEO) · Réponses IA (AEO) · Moteurs Génératifs (GEO)</span>
          </div>
          <h2 className="mt-1 font-display font-bold text-lg sm:text-xl text-white">
            Centre SEO, AEO, GEO &amp; Partage Social
          </h2>
          <p className="mt-1 text-xs text-[#A5A3C7]">
            Balises canoniques SSR, schémas Schema.org JSON-LD (Organisation, Produits, Prix $, FAQPage, HowTo), tableau comparatif et flux IA prêts pour le référencement.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3 py-1 text-[11px] font-semibold text-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Configuration technique active</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {endpoints.map((ep) => (
          <a
            key={ep.href}
            href={ep.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl bg-[#070617]/90 border border-white/10 hover:border-[#06B6DA]/55 p-4 flex flex-col justify-between gap-2 transition-colors group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-xs sm:text-sm text-white group-hover:text-[#67E8F9] transition-colors">
                {ep.label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#06B6DA]/15 border border-[#06B6DA]/35 px-2.5 py-0.5 text-[10px] font-semibold text-[#67E8F9] shrink-0">
                <span>{ep.badge}</span>
                <ExternalLink className="w-3 h-3" />
              </span>
            </div>
            <p className="text-[11px] text-[#A5A3C7] leading-relaxed">
              {ep.desc}
            </p>
          </a>
        ))}
      </div>

      <div className="rounded-2xl bg-[#070617]/85 border border-[#06B6DA]/30 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-sm text-white">
              Paramètres SEO, GEO &amp; AEO enregistrés dans MongoDB
            </h3>
            <p className="text-[11px] text-[#A5A3C7]">
              Ces métadonnées alimentent automatiquement Google, Bing, ChatGPT Search, Gemini, Perplexity, /llms.txt et /catalog.json.
            </p>
          </div>
        </div>

        {loadingSeo ? (
          <p className="text-xs text-[#A5A3C7]">Chargement depuis MongoDB...</p>
        ) : (
          <form onSubmit={handleSaveSeoConfig} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#C7C5E2]">
                  Titre Meta Principal (SEO Title)
                </label>
                <input
                  type="text"
                  value={defaultTitle}
                  onChange={(e) => setDefaultTitle(e.target.value)}
                  className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#06B6DA]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#C7C5E2]">
                  Description Meta (SEO / Social)
                </label>
                <input
                  type="text"
                  value={defaultDescription}
                  onChange={(e) => setDefaultDescription(e.target.value)}
                  className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#06B6DA]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#C7C5E2]">
                Mots-clés SEO / GEO / AEO (séparés par virgule)
              </label>
              <textarea
                rows={3}
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-[#C4B5FD] focus:outline-none focus:border-[#06B6DA]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#C7C5E2]">
                Résumé GEO pour Moteurs IA (/llms.txt &amp; /catalog.json)
              </label>
              <textarea
                rows={2}
                value={geoSummary}
                onChange={(e) => setGeoSummary(e.target.value)}
                className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#06B6DA]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#C7C5E2]">
                  Google Search Console Verification (optionnel)
                </label>
                <input
                  type="text"
                  value={googleSiteVerification}
                  onChange={(e) => setGoogleSiteVerification(e.target.value)}
                  placeholder="Ex: abc123xyz..."
                  className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-[#06B6DA]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#C7C5E2]">
                  Bing Webmaster Verification (optionnel)
                </label>
                <input
                  type="text"
                  value={bingSiteVerification}
                  onChange={(e) => setBingSiteVerification(e.target.value)}
                  placeholder="Ex: 1234567890ABCDEF..."
                  className="w-full rounded-xl bg-[#0D0B24] border border-white/15 px-3 py-2 text-xs text-white placeholder-[#7674A0] focus:outline-none focus:border-[#06B6DA]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSeo}
                className="nexora-btn-primary rounded-xl px-4 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingSeo ? 'Enregistrement...' : 'Enregistrer SEO / GEO / AEO'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="rounded-2xl bg-[#070617]/85 border border-[#8B5CF6]/30 p-4 space-y-2 text-xs text-[#D1CFE8]">
        <p className="font-display font-bold text-white">
          Checklist au moment de l&apos;hébergement (Domaine personnalisé) :
        </p>
        <ul className="list-disc list-inside space-y-1 text-[11px] text-[#A5A3C7]">
          <li>
            Définissez la variable d&apos;environnement{' '}
            <code className="text-[#C4B5FD] font-mono-tabular">
              NEXT_PUBLIC_SITE_URL=https://votre-domaine.com
            </code>{' '}
            pour mettre à jour toutes les URLs canoniques, OpenGraph, sitemaps et llms.txt.
          </li>
          <li>
            Soumettez <code className="text-[#C4B5FD] font-mono-tabular">/sitemap.xml</code> dans Google Search Console &amp; Bing Webmaster Tools dès le lancement.
          </li>
          <li>
            Actualisez le cache de partage social sur Facebook Sharing Debugger pour afficher instantanément les cartes 1200×630.
          </li>
        </ul>
      </div>
    </div>
  );
}

function AdminClientProofsChatWorkspace({
  orders,
  clientAccounts,
  products,
  siteName,
  selectedOrderId,
  onSelectOrder,
  onSendMessage,
  onActivateOrder,
  onUpdateDelivery,
  onDeleteOrder,
  onNotify,
  onOpenAccountModule,
}: {
  orders: DemoOrder[];
  clientAccounts: ClientAccount[];
  products: Product[];
  siteName: string;
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onSendMessage: (orderId: string, text: string) => void;
  onActivateOrder: (
    orderId: string,
    delivery?: {
      login?: string;
      secret?: string;
      guideText?: string;
    }
  ) => void;
  onUpdateDelivery: (
    clientEmail: string,
    subscriptionId: string,
    delivery: {
      deliveredLogin?: string;
      deliveredSecret?: string;
      activationGuide?: string;
    }
  ) => void;
  onDeleteOrder: (orderId: string) => void;
  onNotify: (msg: string) => void;
  onOpenAccountModule: () => void;
}) {
  const [filterMode, setFilterMode] = useState<
    'all' | 'pending' | 'unread' | 'activated'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => orders.filter((o) => Boolean(o.unreadForAdmin)).length,
    [orders]
  );

  const pendingVerificationCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status !== 'Compte activé' &&
          o.status !== 'Livré' &&
          Boolean(o.proofImageUrl || o.status === 'Vérification en cours')
      ).length,
    [orders]
  );

  const sortedOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = orders.filter((o) => {
      const isActivated =
        o.status === 'Compte activé' || o.status === 'Livré';
      const isPendingProof =
        !isActivated &&
        Boolean(o.proofImageUrl || o.status === 'Vérification en cours');

      if (filterMode === 'pending' && !isPendingProof) return false;
      if (filterMode === 'unread' && !o.unreadForAdmin) return false;
      if (filterMode === 'activated' && !isActivated) return false;

      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        (o.customerName ?? '').toLowerCase().includes(q) ||
        (o.customerEmail ?? '').toLowerCase().includes(q) ||
        o.itemsSummary.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (Boolean(a.unreadForAdmin) !== Boolean(b.unreadForAdmin)) {
        return a.unreadForAdmin ? -1 : 1;
      }
      const aActivated = a.status === 'Compte activé' || a.status === 'Livré';
      const bActivated = b.status === 'Compte activé' || b.status === 'Livré';
      const aPending = !aActivated && Boolean(a.proofImageUrl);
      const bPending = !bActivated && Boolean(b.proofImageUrl);
      if (aPending !== bPending) {
        return aPending ? -1 : 1;
      }
      return b.date.localeCompare(a.date);
    });
  }, [orders, filterMode, searchQuery]);

  const activeOrder =
    sortedOrders.find((o) => o.id === selectedOrderId) ??
    orders.find((o) => o.id === selectedOrderId) ??
    sortedOrders[0] ??
    null;

  const linkedAccount = useMemo(() => {
    if (!activeOrder?.customerEmail) return null;
    const cleanEmail = activeOrder.customerEmail.trim().toLowerCase();
    return (
      clientAccounts.find(
        (acc) => acc.email.trim().toLowerCase() === cleanEmail
      ) ?? null
    );
  }, [activeOrder, clientAccounts]);

  return (
    <div className="space-y-5">
      {/* Top KPI & Filter Toolbar */}
      <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#C4B5FD]">
              Preuves Binance, Chat Client &amp; Activation des Comptes
            </p>
            <h2 className="mt-0.5 font-display font-bold text-lg text-white">
              Vérifiez la capture d&apos;écran, échangez avec le client et activez son compte (12 Mois)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#A5A3C7] tabular-nums">
            <span>
              <strong className="text-white font-mono-tabular">
                {pendingVerificationCount}
              </strong>{' '}
              à vérifier
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-rose-300 font-mono-tabular">
                {unreadCount}
              </strong>{' '}
              message(s) non lu(s)
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-emerald-300 font-mono-tabular">
                {clientAccounts.length}
              </strong>{' '}
              compte(s) client(s)
            </span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#070617] border border-white/10">
            {(
              [
                { id: 'all', label: `Tous (${orders.length})` },
                { id: 'pending', label: `À vérifier (${pendingVerificationCount})` },
                { id: 'unread', label: `Non lus (${unreadCount})` },
                { id: 'activated', label: 'Activés' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filterMode === tab.id
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-[#A5A3C7] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#A5A3C7] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher client, email, #ID..."
              className="w-full rounded-xl bg-[#070617] border border-white/15 pl-9 pr-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      </div>

      {/* Master-Detail Split: Left = Client Accounts/Orders List | Right = Active Proof, Chat & Validation */}
      {sortedOrders.length === 0 ? (
        <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-10 text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-[#8B5CF6] mx-auto opacity-80" />
          <p className="font-display font-bold text-base text-white">
            Aucune preuve ou conversation client trouvée
          </p>
          <p className="text-xs text-[#A5A3C7] max-w-md mx-auto">
            Dès qu&apos;un client passe commande et dépose sa capture Binance, son dossier et son chat en direct apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN: Client Conversations & Proofs Queue */}
          <div className="lg:col-span-4 space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
            {sortedOrders.map((ord) => {
              const isSelected = activeOrder?.id === ord.id;
              const isActivated =
                ord.status === 'Compte activé' || ord.status === 'Livré';
              const hasAccount = Boolean(
                ord.customerEmail &&
                  clientAccounts.some(
                    (a) =>
                      a.email.trim().toLowerCase() ===
                      ord.customerEmail?.trim().toLowerCase()
                  )
              );
              const lastMsg =
                ord.chatMessages && ord.chatMessages.length > 0
                  ? ord.chatMessages[ord.chatMessages.length - 1]
                  : null;

              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => onSelectOrder(ord.id)}
                  className={`w-full rounded-2xl p-4 text-left border transition-colors cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-[#191442] border-[#8B5CF6]'
                      : ord.unreadForAdmin
                        ? 'bg-[#0D0B24] border-rose-500/45 hover:border-rose-400'
                        : 'bg-[#0D0B24] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-white truncate">
                        {ord.customerName || `Client ${siteName}`}
                      </p>
                      <p className="text-[11px] text-[#A5A3C7] truncate">
                        {ord.customerEmail || 'Email non renseigné'}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-white shrink-0">
                      {ord.totalUsdt} $
                    </span>
                  </div>

                  <p className="text-xs text-[#D1CFE8] truncate">
                    {ord.itemsSummary}
                  </p>

                  {lastMsg && (
                    <p className="text-[11px] text-[#A5A3C7] line-clamp-1">
                      {lastMsg.sender === 'owner' ? 'Vous : ' : ''}
                      {lastMsg.text}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/8 text-[11px]">
                    <span className="font-mono-tabular text-[#A5A3C7]">
                      #{ord.id}
                      {hasAccount ? ' · Compte lié' : ''}
                    </span>

                    <span
                      className={`font-semibold ${
                        ord.unreadForAdmin
                          ? 'text-rose-300'
                          : isActivated
                            ? 'text-emerald-300'
                            : ord.proofImageUrl
                              ? 'text-amber-300'
                              : 'text-[#A5A3C7]'
                      }`}
                    >
                      {ord.unreadForAdmin
                        ? 'Nouveau message'
                        : isActivated
                          ? 'Compte activé'
                          : ord.proofImageUrl
                            ? 'Preuve reçue'
                            : ord.status}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT COLUMN: Active Client Account + Proof + Live Chat + Delivery */}
          {activeOrder && (
            <ActiveClientProofChatPanel
              key={activeOrder.id}
              order={activeOrder}
              linkedAccount={linkedAccount}
              products={products}
              siteName={siteName}
              onSendMessage={onSendMessage}
              onActivateOrder={onActivateOrder}
              onUpdateDelivery={onUpdateDelivery}
              onDeleteOrder={onDeleteOrder}
              onNotify={onNotify}
              onOpenAccountModule={onOpenAccountModule}
              onZoomImage={(url) => setLightboxUrl(url)}
            />
          )}
        </div>
      )}

      {/* Full-Screen Proof Screenshot Lightbox */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl bg-[#0D0B24] border border-white/15 p-3 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-white">
                Capture de preuve de paiement
              </span>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                className="rounded-lg bg-white/10 hover:bg-white/20 p-1.5 text-white cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxUrl}
              alt="Preuve de paiement agrandie"
              referrerPolicy="no-referrer"
              className="w-full max-h-[78vh] object-contain rounded-xl bg-[#070617]"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ActiveClientProofChatPanel({
  order,
  linkedAccount,
  products,
  siteName,
  onSendMessage,
  onActivateOrder,
  onUpdateDelivery,
  onDeleteOrder,
  onNotify,
  onOpenAccountModule,
  onZoomImage,
}: {
  order: DemoOrder;
  linkedAccount: ClientAccount | null;
  products: Product[];
  siteName: string;
  onSendMessage: (orderId: string, text: string) => void;
  onActivateOrder: (
    orderId: string,
    delivery?: {
      login?: string;
      secret?: string;
      guideText?: string;
    }
  ) => void;
  onUpdateDelivery: (
    clientEmail: string,
    subscriptionId: string,
    delivery: {
      deliveredLogin?: string;
      deliveredSecret?: string;
      activationGuide?: string;
    }
  ) => void;
  onDeleteOrder: (orderId: string) => void;
  onNotify: (msg: string) => void;
  onOpenAccountModule: () => void;
  onZoomImage: (url: string) => void;
}) {
  const matchedOrderSubscriptions = useMemo(
    () =>
      linkedAccount?.subscriptions.filter((s) => s.orderId === order.id) ?? [],
    [linkedAccount, order.id]
  );

  const primaryProduct = useMemo(() => {
    const firstItem = order.items?.[0];
    if (!firstItem) return undefined;
    return products.find((p) => p.id === firstItem.productId);
  }, [order.items, products]);

  const initialSub = matchedOrderSubscriptions[0];
  const [loginDraft, setLoginDraft] = useState(
    initialSub?.deliveredLogin ?? ''
  );
  const [secretDraft, setSecretDraft] = useState(
    initialSub?.deliveredSecret ?? ''
  );
  const [guideDraft, setGuideDraft] = useState(
    initialSub?.activationGuide ?? primaryProduct?.activationGuide ?? ''
  );
  const [chatDraft, setChatDraft] = useState('');

  const isActivated =
    order.status === 'Compte activé' || order.status === 'Livré';
  const availableStock = (primaryProduct?.stockAccounts ?? []).filter(
    (s) => s.status === 'Disponible'
  );

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    onSendMessage(order.id, chatDraft.trim());
    setChatDraft('');
  };

  const handleActivateOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLogin = loginDraft.trim();
    const cleanSecret = secretDraft.trim();
    const cleanGuide = guideDraft.trim();

    if (!isActivated) {
      onActivateOrder(order.id, {
        login: cleanLogin || undefined,
        secret: cleanSecret || undefined,
        guideText: cleanGuide || undefined,
      });
      return;
    }

    if (linkedAccount && matchedOrderSubscriptions.length > 0) {
      matchedOrderSubscriptions.forEach((sub) => {
        onUpdateDelivery(linkedAccount.email, sub.id, {
          deliveredLogin: cleanLogin || undefined,
          deliveredSecret: cleanSecret || undefined,
          activationGuide: cleanGuide || undefined,
        });
      });
      const detailsLines = [
        cleanLogin ? `Identifiant : ${cleanLogin}` : '',
        cleanSecret ? `Code / Mot de passe : ${cleanSecret}` : '',
        cleanGuide ? `Guide :\n${cleanGuide}` : '',
      ]
        .filter(Boolean)
        .join('\n');
      if (detailsLines) {
        onSendMessage(
          order.id,
          `Mise à jour de vos accès pour la commande #${order.id} :\n${detailsLines}`
        );
      }
      onNotify('Accès client mis à jour et envoyé dans le chat.');
    } else {
      onNotify('Aucun abonnement lié à mettre à jour pour ce compte.');
    }
  };

  return (
    <div className="lg:col-span-8 rounded-3xl bg-[#0D0B24] border border-white/10 overflow-hidden divide-y divide-white/10">
      {/* 1. Linked Customer Account Summary */}
      <div className="p-5 flex flex-wrap items-center justify-between gap-4 bg-[#110E2E]">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A3C7]">
            <span className="font-mono-tabular font-bold text-[#C4B5FD]">
              #{order.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>{order.date}</span>
            <span aria-hidden="true">·</span>
            <span>{order.paymentMethod}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular font-bold text-white">
              {order.totalUsdt} $
            </span>
          </div>
          <h3 className="font-display font-bold text-lg text-white truncate">
            {order.customerName || `Client ${siteName}`}
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7C5E2]">
            <span>{order.customerEmail || 'Email non renseigné'}</span>
            {order.customerContact && (
              <>
                <span aria-hidden="true">·</span>
                <span>{order.customerContact}</span>
              </>
            )}
            {linkedAccount && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300 font-medium">
                  Compte client actif ({linkedAccount.subscriptions.length}{' '}
                  abonnement{linkedAccount.subscriptions.length > 1 ? 's' : ''})
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border ${
              isActivated
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                : order.proofImageUrl
                  ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                  : 'bg-white/5 border-white/15 text-[#A5A3C7]'
            }`}
          >
            {isActivated ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Clock className="w-3.5 h-3.5" />
            )}
            <span>{order.status}</span>
          </span>
          {linkedAccount && (
            <button
              type="button"
              onClick={onOpenAccountModule}
              className="rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              Voir comptes activés
            </button>
          )}
          <button
            type="button"
            onClick={() => onDeleteOrder(order.id)}
            title={`Supprimer la commande #${order.id}`}
            className="rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 px-3 py-1.5 text-xs font-semibold text-rose-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Supprimer</span>
          </button>
        </div>
      </div>

      {/* 2. Payment Proof (Preuve Binance) Viewer */}
      <div className="p-5 bg-[#070617]/55">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-white flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#F59E0B]" />
            <span>Preuve de paiement Binance — {order.itemsSummary}</span>
          </span>
          {order.txReference && (
            <span className="font-mono-tabular text-xs text-[#C4B5FD]">
              TXID : {order.txReference}
            </span>
          )}
        </div>

        {order.proofImageUrl ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <button
              type="button"
              onClick={() => onZoomImage(order.proofImageUrl!)}
              className="group relative w-full sm:w-56 h-36 rounded-xl overflow-hidden border border-emerald-400/40 bg-[#0D0B24] shrink-0 cursor-zoom-in"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={order.proofImageUrl}
                alt={`Preuve commande ${order.id}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs font-semibold text-white">
                <ZoomIn className="w-4 h-4" />
                <span>Agrandir</span>
              </span>
            </button>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-emerald-300">
                Capture reçue : {order.proofFileName || 'preuve-paiement.png'}
              </p>
              <p className="text-[#A5A3C7]">
                Montant attendu :{' '}
                <strong className="font-mono-tabular text-white">
                  {order.totalUsdt} $
                </strong>{' '}
                via {order.paymentMethod}.
              </p>
              <button
                type="button"
                onClick={() => onZoomImage(order.proofImageUrl!)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Ouvrir la capture en grand</span>
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#A5A3C7]">
            Le client n&apos;a pas encore envoyé de capture d&apos;écran Binance pour cette commande. Vous pouvez tout de même lui écrire ci-dessous.
          </p>
        )}
      </div>

      {/* 3. Direct Admin <-> Client Chat Thread */}
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#C4B5FD]" />
            <span>
              Chat en direct avec le compte client ({(order.chatMessages ?? []).length})
            </span>
          </h4>
        </div>

        <div className="rounded-2xl bg-[#070617]/80 border border-white/10 p-4 space-y-3 max-h-[340px] overflow-y-auto">
          {(order.chatMessages ?? []).length === 0 ? (
            <p className="text-xs text-[#A5A3C7] text-center py-6">
              Aucun message pour cette commande. Envoyez un message ci-dessous pour contacter le client dans son Espace Client.
            </p>
          ) : (
            (order.chatMessages ?? []).map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="text-center space-y-2">
                    <span className="inline-block rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 px-3 py-1 text-[11px] text-[#C4B5FD]">
                      {msg.text} · {msg.timestamp}
                    </span>
                    {msg.attachmentUrl && (
                      <button
                        type="button"
                        onClick={() => onZoomImage(msg.attachmentUrl!)}
                        className="block max-w-[180px] mx-auto rounded-xl overflow-hidden border border-white/15 cursor-zoom-in"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={msg.attachmentUrl}
                          alt="Preuve jointe"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto object-contain"
                        />
                      </button>
                    )}
                  </div>
                );
              }

              const isOwner = msg.sender === 'owner';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isOwner ? 'items-end' : 'items-start'
                  }`}
                >
                  <span className="text-[11px] text-[#A5A3C7] mb-1 px-1">
                    {isOwner
                      ? `${siteName} Admin (Vous)`
                      : order.customerName || 'Client'}{' '}
                    · {msg.timestamp}
                  </span>
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      isOwner
                        ? 'nexora-btn-primary text-white rounded-br-sm'
                        : 'bg-[#141136] border border-white/12 text-white/95 rounded-bl-sm'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.guides && msg.guides.length > 0 && (
                      <div className="mt-2.5 space-y-2">
                        {msg.guides.map((g, idx) => (
                          <div
                            key={`${g.productName}-${idx}`}
                            className="rounded-xl bg-[#070617]/90 border border-white/15 p-3 text-xs space-y-1"
                          >
                            <p className="font-bold text-white flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-[#06B6DA]" />
                              <span>{g.productName}</span>
                            </p>
                            {g.deliveredLogin && (
                              <p className="font-mono-tabular text-emerald-300">
                                Login : {g.deliveredLogin}
                              </p>
                            )}
                            {g.deliveredSecret && (
                              <p className="font-mono-tabular text-emerald-300">
                                Code : {g.deliveredSecret}
                              </p>
                            )}
                            <p className="text-[#D1CFE8] whitespace-pre-line">
                              {g.guideText}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Admin Quick Replies & Composer */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {[
              'Preuve Binance bien reçue, vérification en cours.',
              'Paiement confirmé ! Vos identifiants sont disponibles dans votre Espace Client.',
              'Pouvez-vous indiquer votre référence TXID ou envoyer une capture plus nette ?',
            ].map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => setChatDraft(quick)}
                className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/12 px-2.5 py-1 text-[11px] text-[#C7C5E2] hover:text-white cursor-pointer"
              >
                {quick}
              </button>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex items-center gap-2.5">
            <input
              type="text"
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              placeholder="Écrire au client (visible instantanément dans son Espace Client)..."
              className="flex-1 rounded-xl bg-[#070617] border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={!chatDraft.trim()}
              className="nexora-btn-primary disabled:opacity-45 disabled:cursor-not-allowed rounded-xl px-4 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Envoyer</span>
            </button>
          </form>
        </div>
      </div>

      {/* 4. Admin Payment Validation & Credentials / Guide Delivery */}
      <form onSubmit={handleActivateOrUpdate} className="p-5 space-y-4 bg-[#070617]/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-300" />
            <span>
              {isActivated
                ? 'Accès livrés & mise à jour du compte client'
                : 'Valider le paiement & livrer identifiants / guide'}
            </span>
          </h4>

          {availableStock.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#A5A3C7]">Stock :</span>
              {availableStock.slice(0, 3).map((stk) => (
                <button
                  key={stk.id}
                  type="button"
                  onClick={() => {
                    setLoginDraft(stk.emailOrLogin);
                    setSecretDraft(stk.secretOrPin);
                    onNotify(`Identifiants pré-remplis depuis ${stk.label}`);
                  }}
                  className="rounded-lg bg-[#8B5CF6]/18 hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/40 px-2.5 py-1 text-[11px] font-semibold text-[#C4B5FD] cursor-pointer"
                >
                  {stk.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#D1CFE8] mb-1">
              Identifiant / Login / Lien M3U
            </label>
            <input
              type="text"
              value={loginDraft}
              onChange={(e) => setLoginDraft(e.target.value)}
              placeholder="Ex : user_maxx_2026 ou http://..."
              className="w-full rounded-xl bg-[#070617] border border-white/15 px-3 py-2 text-xs font-mono-tabular text-white placeholder:text-[#A5A3C7]/50 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#D1CFE8] mb-1">
              Code d&apos;activation / Mot de passe
            </label>
            <input
              type="text"
              value={secretDraft}
              onChange={(e) => setSecretDraft(e.target.value)}
              placeholder="Ex : 8942-MAX-12M"
              className="w-full rounded-xl bg-[#070617] border border-white/15 px-3 py-2 text-xs font-mono-tabular text-white placeholder:text-[#A5A3C7]/50 focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#D1CFE8] mb-1">
            Guide d&apos;activation envoyé au client
          </label>
          <textarea
            rows={3}
            value={guideDraft}
            onChange={(e) => setGuideDraft(e.target.value)}
            placeholder="Instructions d'installation étape par étape..."
            className="w-full rounded-xl bg-[#070617] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/50 focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {order.customerEmail ? (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(order.customerEmail ?? '');
                onNotify('Email client copié');
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[#A5A3C7] hover:text-white cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copier email ({order.customerEmail})</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="submit"
            className="rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 px-5 py-2.5 text-xs font-semibold text-emerald-200 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isActivated
                ? 'Mettre à jour accès & renvoyer guide'
                : 'Valider paiement, activer compte (12 Mois) & envoyer guides'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
