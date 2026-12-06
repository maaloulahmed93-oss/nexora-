export type ProductCategory =
  | 'iptv'
  | 'streaming'
  | 'music'
  | 'gaming'
  | 'productivity';

export type BrandKey =
  | 'movietop'
  | 'alpha'
  | 'alpha-acs'
  | 'shark'
  | 'sonic'
  | 'streamx2'
  | 'exstrem'
  | 'smartx2'
  | 'smartx2-4k'
  | 'matador'
  | 'xstream'
  | 'mmtv'
  | 'mistar'
  | 'iptv'
  | 'custom';

export interface ProductDurationOption {
  id: string;
  label: string;
  months: number;
  priceUsdt: number;
  savingsLabel?: string;
}

export interface ProductAccountOption {
  id: string;
  label: string;
  description: string;
  priceDelta: number;
}

export interface AdminAccountStockItem {
  id: string;
  label: string;
  emailOrLogin: string;
  secretOrPin: string;
  durationLabel: string;
  status: 'Disponible' | 'Attribué';
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortTagline: string;
  category: ProductCategory;
  categoryLabel: string;
  brand: BrandKey;
  imageUrl?: string;
  customTitle?: string;
  customAccent?: 'purple' | 'blue' | 'emerald' | 'amber' | 'rose' | 'cyan';
  badge?: 'Top' | 'Populaire' | 'Nouveau';
  startingPriceUsdt: number;
  isPopularHome: boolean;
  rating: number;
  reviewsCount: number;
  deliverySpeed: string;
  warranty: string;
  description: string;
  features: string[];
  durations: ProductDurationOption[];
  accountTypes: ProductAccountOption[];
  specs: { label: string; value: string }[];
  activationGuide?: string;
  stockAccounts?: AdminAccountStockItem[];
}

export const CATEGORIES: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'Tous les abonnements' },
  { id: 'iptv', label: 'IPTV 12 Mois' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'prod-movietop-iptv',
    slug: 'movietop-iptv',
    name: 'MovieTop IPTV',
    shortTagline: 'TV Live · Movies · Series · Sports · 12 Mois',
    category: 'iptv',
    categoryLabel: 'IPTV Cinéma & VOD',
    brand: 'movietop',
    imageUrl: '/assets/aistudio/IMG-20261129-WA0002_47c96d5b.jpg',
    badge: 'Populaire',
    startingPriceUsdt: 13,
    isPopularHome: true,
    rating: 4.9,
    reviewsCount: 384,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Renouvellement depuis votre compte',
    description:
      "Profitez de l'abonnement MovieTop IPTV Premium (12 Mois) : un accès complet aux chaînes TV Live mondiales, aux dernières sorties cinéma, aux séries intégrales en VOD et aux grands rendez-vous sportifs en qualité HD, Full HD & 4K avec renouvellement direct depuis votre compte.",
    features: [
      'Abonnement annuel complet (12 Mois) renouvelable depuis votre compte',
      'TV Live & Channels Worldwide : +20 000 chaînes internationales (FR, AR, EN, EU)',
      'Movies & Series : +60 000 films & séries VOD actualisés chaque semaine',
      'Sports en direct avec serveurs Anti-Freeze haute stabilité et guide EPG / Replay',
      'Compatible Smart TV, Android TV, FireStick, iOS, PC, MAG (Xtream Codes & M3U)',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 13 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion (Xtream / M3U)',
        description:
          'Utilisable sur tous vos appareils, 1 écran à la fois · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions Simultanées',
        description:
          'Regardez films, séries et TV Live sur deux écrans en même temps · Renouvelable depuis votre compte',
        priceDelta: 10,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Contenu', value: 'TV Live, Movies, Series, Sports' },
      { label: 'Chaînes & VOD', value: '+20K Live · +60K VOD' },
      { label: 'Renouvellement', value: 'Depuis votre compte' },
    ],
    activationGuide:
      "1. Téléchargez IPTV Smarters Pro, TiviMate ou IBO Player sur votre Smart TV, Box Android, FireStick ou mobile.\n2. Choisissez « Se connecter avec l'API Xtream Codes » (ou chargez le lien M3U fourni).\n3. Saisissez l'URL du serveur, le Nom d'utilisateur et le Mot de passe reçus pour votre abonnement MovieTop IPTV 12 Mois.\n4. Actualisez la liste des chaînes et VOD : votre accès annuel est prêt avec renouvellement direct depuis votre compte.",
  },
  {
    id: 'prod-shark-iptv',
    slug: 'shark-iptv-4k',
    name: 'Shark IPTV 4K',
    shortTagline: 'Ultra HD 4K · beIN, Sky, CANAL+ · 12 Mois',
    category: 'iptv',
    categoryLabel: 'IPTV 4K & Sports',
    brand: 'shark',
    imageUrl: '/assets/aistudio/IMG-20261203-WA0007_1__04da327a.jpg',
    badge: 'Nouveau',
    startingPriceUsdt: 18,
    isPopularHome: true,
    rating: 5.0,
    reviewsCount: 429,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Qualité Ultra HD 4K garantie',
    description:
      "Shark IPTV 4K Premium Subscription (12 Mois) réunit le meilleur de la télévision en Ultra HD 4K : plus de 25 000 chaînes mondiales incluant beIN SPORTS, Sky Sports et CANAL+, ainsi qu'un immense catalogue Movies & Series (+80 000 VOD) avec EPG, Catch-Up et renouvellement depuis votre compte.",
    features: [
      'Abonnement 12 Mois Ultra HD 4K · Renouvellement depuis votre compte',
      'Bouquets Premium inclus : beIN SPORTS, Sky Sports, CANAL+ & Channels Worldwide',
      'TV Live : +25 000 chaînes en Ultra HD 4K, FHD & HD avec guide TV (EPG) et Replay',
      'Movies & Series : +80 000 films et séries en haute définition mis à jour en continu',
      'Compatible Smart TV, Fire TV Stick, Apple TV, Android, iOS, PC (VLC) & boîtiers MAG',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 18 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion Ultra HD 4K (Xtream / M3U)',
        description:
          'Flux 4K UHD prioritaire, 1 écran à la fois · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions Ultra HD 4K Simultanées',
        description:
          '2 flux Ultra HD 4K simultanés sur vos écrans · Renouvelable depuis votre compte',
        priceDelta: 12,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Qualité', value: 'Ultra HD 4K / FHD' },
      { label: 'Bouquets', value: 'beIN SPORTS · Sky · CANAL+' },
      { label: 'Renouvellement', value: 'Depuis votre compte' },
    ],
    activationGuide:
      "1. Ouvrez IPTV Smarters Pro, TiviMate, XCIPTV ou IBO Player sur votre TV, Box ou smartphone.\n2. Choisissez « Connexion Xtream Codes API » ou importez votre playlist M3U.\n3. Saisissez les accès Shark IPTV 4K reçus (valables 12 Mois complets).\n4. Profitez de beIN SPORTS, Sky Sports, CANAL+, films et séries en Ultra HD 4K avec renouvellement depuis votre compte.",
  },
  {
    id: 'prod-alpha-acs-iptv',
    slug: 'alpha-acs-iptv',
    name: 'Alpha ACs',
    shortTagline: 'Shahid · Diwan Sport · Education · 4K · 12 Mois',
    category: 'iptv',
    categoryLabel: 'Pack 12 Mois · Sport & Éducation',
    brand: 'alpha-acs',
    imageUrl: '/assets/aistudio/IMG-20261204-WA0000_6ffd117b.jpg',
    badge: 'Top',
    startingPriceUsdt: 26,
    isPopularHome: true,
    rating: 4.9,
    reviewsCount: 412,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Pack Tout-en-un Shahid, Diwan & Education',
    description:
      "Profitez du pack complet Alpha ACs Abonnement 12 Mois : la formule tout-en-un réunissant le bouquet Alpha / ACs Live TV & VOD en 4K UHD, le divertissement arabe Shahid, les retransmissions Diwan Sport (Ligue & compétitions en direct) et le bouquet Education / Taalimiya avec codec HEVC H.265, EPG et Time-Shift.",
    features: [
      'Pack complet 12 Mois · Renouvellement direct depuis votre compte',
      'Divertissement arabe & séries exclusives avec accès Shahid et immense catalogue VOD',
      'Diwan Sport inclus : suivez les matchs locaux, tournois et événements sportifs en direct',
      'Bouquet Education (Taalimiya) intégré pour programmes éducatifs et soutien scolaire',
      'Qualité SD / HD / Full HD / 4K (HEVC H.265) avec EPG, Replay & compatibilité Smart TV, Box Android, récepteurs et mobile',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 26 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion / Code Alpha ACs (12 Mois)',
        description:
          'Accès complet Shahid, Diwan Sport, Education & 4K TV sur votre appareil · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions Simultanées',
        description:
          'Profitez de tout le pack Alpha ACs sur 2 écrans en simultané · Renouvelable depuis votre compte',
        priceDelta: 16,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Pack Inclus', value: 'Shahid · Diwan Sport · Education' },
      { label: 'Qualité & Codec', value: '4K UHD / FHD · HEVC H.265' },
      { label: 'Compatibilité', value: 'Smart TV · Box Android · Récepteur · Mobile' },
    ],
    activationGuide:
      "1. Installez l'application Alpha / ACs (ou IPTV Smarters Pro, TiviMate, IBO Player) sur votre Smart TV, Box Android, récepteur compatible ou smartphone.\n2. Sélectionnez l'activation par Code Alpha ACs ou Xtream Codes API.\n3. Saisissez vos accès reçus (valables 12 Mois complets).\n4. Profitez immédiatement des chaînes 4K TV, Shahid, Diwan Sport et Education avec guide EPG et Replay.",
  },
  {
    id: 'prod-sonic-tv',
    slug: 'sonic-tv',
    name: 'Sonic TV',
    shortTagline: 'TV Live · Films · Séries · Sports · 4K UHD',
    category: 'iptv',
    categoryLabel: 'IPTV 4K UHD & Anime',
    brand: 'sonic',
    imageUrl: '/assets/aistudio/IMG-20261130-WA0000_1__b400e4bd.jpg',
    badge: 'Nouveau',
    startingPriceUsdt: 12,
    isPopularHome: true,
    rating: 4.9,
    reviewsCount: 312,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Qualité HD / 4K UHD garantie',
    description:
      "Découvrez Sonic TV Abonnement IPTV (12 Mois) : une plateforme ultra-rapide pensée pour toute la famille avec TV Live En Direct, Films & Movies récents, Séries & Anime populaires, ainsi que les plus grands événements Sports en qualité HD, Full HD & 4K UHD, avec renouvellement direct depuis votre compte.",
    features: [
      'Abonnement annuel complet 12 Mois · Renouvellement depuis votre compte',
      'TV Live En Direct : +22 000 chaînes mondiales (FR, AR, EN, Sports, Jeunesse, Info)',
      'Films, Séries & Anime : +70 000 titres VOD dont blockbusters, séries complètes et anime cultes',
      'Sports en direct : Football, Ligue des Champions, Premier League, UFC & chaînes PPV en 4K UHD',
      'Qualité HD / 4K UHD ultra-fluide avec technologie Anti-Freeze, guide EPG & Replay multi-écrans',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 12 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion 4K UHD (Xtream / M3U)',
        description:
          'Accès rapide multi-appareils en HD / 4K UHD, 1 écran à la fois · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions 4K UHD Simultanées',
        description:
          'Profitez de TV Live, Films, Séries & Sports sur 2 écrans en simultané · Renouvelable depuis votre compte',
        priceDelta: 8,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Qualité', value: 'HD / 4K UHD' },
      { label: 'Contenu', value: 'Live · Films · Séries · Sports' },
      { label: 'Renouvellement', value: 'Depuis votre compte' },
    ],
    activationGuide:
      "1. Installez IPTV Smarters Pro, TiviMate, XCIPTV ou IBO Player sur votre Smart TV, Box Android, FireStick, PC ou mobile.\n2. Sélectionnez « Connexion avec Xtream Codes API » (ou chargez votre lien M3U).\n3. Saisissez vos identifiants Sonic TV reçus (Serveur, Nom d'utilisateur, Mot de passe) valables 12 Mois.\n4. Actualisez vos bouquets : accédez immédiatement à TV Live En Direct, Films, Séries, Anime et Sports en 4K UHD.",
  },
  {
    id: 'prod-smartx2-4k-iptv',
    slug: 'smartx2-4k-ultra-hd',
    name: 'SmartX2 4K Ultra HD',
    shortTagline: '4K Ultra HD · Live · Video · Events · Kids',
    category: 'iptv',
    categoryLabel: 'IPTV 4K Ultra HD · Best Choice',
    brand: 'smartx2-4k',
    imageUrl: '/assets/aistudio/IMG-20261203-WA0004_39de995f.jpg',
    badge: 'Populaire',
    startingPriceUsdt: 16,
    isPopularHome: true,
    rating: 4.9,
    reviewsCount: 335,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Qualité 4K Ultra HD & Anti-Freeze',
    description:
      "SmartX2 4K Ultra HD Premium IPTV Service (12 Mois) — Enjoy The Best TV Experience ! Cette édition Best Choice 4K Ultra HD propose une interface intuitive dédiée (Live, Video VOD, Events Sport & PPV, Audio, Settings) regroupant chaînes mondiales (Worldwide Channels), Films & Séries, Sports Channels et Kids Channels pour toute la famille.",
    features: [
      'Édition Best Choice 4K Ultra HD (12 Mois) · Renouvellement depuis votre compte',
      'Sections structurées : Live TV, Video (Movies & Series), Events (matchs & PPV en direct) et Audio',
      'Worldwide Channels & Sports Channels : +25 000 chaînes internationales en 4K Ultra HD / FHD',
      'Kids Channels & Espace Famille : chaînes jeunesse sécurisées, dessins animés et divertissement',
      'Compatible Android TV, Fire TV Stick (Downloader), Smart TV Samsung/LG, Apple TV, iOS & PC via Xtream / M3U',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 16 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion 4K Ultra HD (Smart TV / App)',
        description:
          'Flux 4K Ultra HD haute stabilité, 1 écran à la fois · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions 4K Ultra HD Simultanées',
        description:
          '2 écrans en simultané sur Live, Video, Events & Kids · Renouvelable depuis votre compte',
        priceDelta: 10,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Qualité', value: '4K Ultra HD / FHD / HD' },
      { label: 'Sections', value: 'Live · Video · Events · Kids · Audio' },
      { label: 'Compatibilité', value: 'Android TV · FireStick · Samsung/LG · iOS' },
    ],
    activationGuide:
      "1. Installez l'application SmartX2 (ou IPTV Smarters Pro, TiviMate, IBO Player) sur votre Android TV, FireStick, Smart TV ou mobile.\n2. Ouvrez l'application et choisissez la connexion par identifiants Xtream Codes ou code SmartX2.\n3. Entrez vos accès 12 Mois reçus après confirmation.\n4. Naviguez directement dans Live, Video, Events et Kids Channels en 4K Ultra HD.",
  },
  {
    id: 'prod-matador-pro',
    slug: 'matador-pro-iptv',
    name: 'Matador Pro',
    shortTagline: 'Live TV · Sports · Films & Séries VOD · 12 Mois',
    category: 'iptv',
    categoryLabel: 'IPTV Pro · Android & Récepteurs',
    brand: 'matador',
    imageUrl: '/assets/aistudio/IMG-20261203-WA0011_b2932187.jpg',
    badge: 'Top',
    startingPriceUsdt: 10,
    isPopularHome: true,
    rating: 4.9,
    reviewsCount: 284,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Serveurs dédiés Anti-Freeze',
    description:
      "Profitez de l'abonnement Matador Pro IPTV (12 Mois) : une solution de streaming haute performance très prisée sur Android TV, Box Android, Smart TV et récepteurs compatibles (Samsat, StarSat, Ecosat). Accédez à des milliers de chaînes TV Live mondiales (Sports en direct, bouquets arabes, français, turcs et européens) ainsi qu'à une vidéothèque VOD complète de films récents et séries populaires avec guide EPG.",
    features: [
      'Abonnement annuel 12 Mois · Activation par code Matador Pro ou identifiants Xtream / M3U',
      'Chaînes Sports & Live TV : grands championnats de football, compétitions internationales & news en SD/HD/FHD',
      'Bouquets internationaux complets : chaînes arabes, françaises, turques, maghrébines & jeunesse',
      'Catalogue VOD riche et actualisé : films récents, classiques du cinéma & séries complètes avec EPG',
      'Compatible Android Smart TV (Sony, TCL, Xiaomi), Android Box, Smart TV Samsung/LG, récepteurs satellite & mobile',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 10 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion / Code Matador Pro (12 Mois)',
        description:
          'Activation simple par code ou Xtream / M3U, 1 écran à la fois · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions Simultanées',
        description:
          'Regardez Sports, Live TV & VOD sur deux écrans en simultané · Renouvelable depuis votre compte',
        priceDelta: 8,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Qualité', value: 'HD / Full HD / 4K' },
      { label: 'Activation', value: 'Code Matador Pro · Xtream · M3U' },
      { label: 'Compatibilité', value: 'Android TV · Smart TV · Récepteurs' },
    ],
    activationGuide:
      "1. Installez l'application Matador Pro (via Downloader / APK) ou un lecteur compatible (IBO Player, XCIPTV, TiviMate) sur votre Android TV, Box ou Smart TV.\n2. Ouvrez l'application et sélectionnez l'activation par Code Matador Pro ou Xtream Codes API.\n3. Saisissez le code ou les identifiants reçus après confirmation (valables 12 Mois).\n4. Actualisez vos bouquets et profitez des chaînes Live, Sports et VOD avec guide EPG.",
  },
  {
    id: 'prod-xstream-iptv',
    slug: 'xstream-iptv',
    name: 'Xstream IPTV',
    shortTagline: 'Xtream Codes API · Live TV · Sports · VOD 4K',
    category: 'iptv',
    categoryLabel: 'IPTV Xtream API · 4K UHD',
    brand: 'xstream',
    imageUrl: '/assets/aistudio/IMG-20261203-WA0010_283b9b2b.jpg',
    badge: 'Populaire',
    startingPriceUsdt: 11,
    isPopularHome: true,
    rating: 4.9,
    reviewsCount: 342,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Architecture Xtream API rapide',
    description:
      "Découvrez l'abonnement Xstream IPTV (12 Mois) propulsé par le protocole universel Xtream Codes API (Serveur + Utilisateur + Mot de passe). Connectez-vous en quelques secondes sans fichier M3U lourd et accédez à plus de 20 000 chaînes TV Live mondiales (Sports, Cinéma, Info, Enfants) et +60 000 films & séries VOD en HD, Full HD & 4K avec EPG, Catch-Up Replay et contrôle parental.",
    features: [
      'Abonnement 12 Mois via Xtream Codes API ultra-rapide · Renouvellement depuis votre compte',
      'Plus de 20 000 chaînes Live TV mondiales : Sports (beIN, RMC, CANAL+), News, Cinéma, Kids & bouquets FR/AR/UK/US/TR',
      'Bibliothèque VOD +60 000 Films & Séries actualisée en continu (VF, VOSTFR & multilingue)',
      'Fonctions avancées : Guide TV (EPG) complet, Catch-Up / Replay, favoris & contrôle parental',
      'Compatible IPTV Smarters Pro, TiviMate, XCIPTV, IBO Player sur Smart TV Samsung/LG, Android TV, FireStick, iOS & PC',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 11 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion Xtream API (12 Mois)',
        description:
          'URL Serveur, Utilisateur & Mot de passe multi-appareils, 1 écran à la fois · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions Xtream Simultanées',
        description:
          'Regardez deux flux Live ou VOD en même temps sur deux appareils · Renouvelable depuis votre compte',
        priceDelta: 8,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Protocole', value: 'Xtream Codes API & M3U' },
      { label: 'Contenu', value: '+20K Live · +60K VOD · EPG & Replay' },
      { label: 'Qualité', value: 'HD / Full HD / 4K UHD' },
    ],
    activationGuide:
      "1. Téléchargez IPTV Smarters Pro, TiviMate, XCIPTV ou IBO Player sur votre Smart TV, Android TV, FireStick, smartphone ou PC.\n2. Sélectionnez « Connexion avec Xtream Codes API ».\n3. Entrez les 3 paramètres Xstream reçus : URL du serveur, Nom d'utilisateur et Mot de passe (valables 12 Mois).\n4. Chargez la liste des chaînes et l'EPG pour profiter instantanément du Live TV, Sports et VOD.",
  },
  {
    id: 'prod-mmtv-iptv',
    slug: 'mmtv-iptv',
    name: 'MMTV',
    shortTagline: 'beIN · Diwan Sport · Shahid · Netflix VOD · 4K',
    category: 'iptv',
    categoryLabel: 'IPTV 4K · beIN & Diwan Sport',
    brand: 'mmtv',
    imageUrl: '/assets/aistudio/IMG-20261203-WA0009_cb82c282.jpg',
    badge: 'Populaire',
    startingPriceUsdt: 10,
    isPopularHome: true,
    rating: 4.9,
    reviewsCount: 391,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Anti-Freeze & Zapping Rapide',
    description:
      "Profitez de l'abonnement MMTV IPTV (12 Mois), l'une des solutions les plus complètes en Tunisie et au Maghreb : bouquets sportifs beIN SPORTS, RMC Sport et Diwan Sport en direct, +15 000 chaînes internationales (Tunisie, France TF1/M6/CANAL+, Maghreb, Italie, Espagne) et une immense bibliothèque VOD (+60 000 films et séries issus de Netflix, Shahid, Disney+, HBO et Prime Video) en HD, FHD & 4K.",
    features: [
      'Abonnement complet 12 Mois · Code d’activation MMTV, Xtream Codes ou lien M3U',
      'Bouquets Sport complets : beIN SPORTS, RMC Sport & Diwan Sport pour suivre ligues locales et compétitions européennes',
      'Chaînes Live mondiales (+15 000) : Tunisie, France, Maghreb, Moyen-Orient, Europe & Amérique avec zapping rapide',
      'VOD Géante (+60 000 titres) : catalogues Netflix, Shahid, Disney+, HBO, Prime Video avec Replay / EPG multi-jours',
      'Compatible appli officielle MMTV, Hot Player, IBO Player, TiviMate sur Smart TV Samsung/LG, Android TV, FireStick, MAG & Enigma2',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 10 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion / Code MMTV (12 Mois)',
        description:
          'Accès complet beIN, Diwan Sport & VOD 4K sur votre appareil · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions MMTV Simultanées',
        description:
          'Regardez sport, Live TV et séries sur 2 écrans en simultané · Renouvelable depuis votre compte',
        priceDelta: 8,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Sport & Bouquets', value: 'beIN · Diwan Sport · RMC · Shahid' },
      { label: 'Chaînes & VOD', value: '+15K Live · +60K VOD 4K' },
      { label: 'Compatibilité', value: 'Smart TV · Android · FireStick · MAG' },
    ],
    activationGuide:
      "1. Installez l'application MMTV (via Downloader / APK sur Android TV & FireStick) ou utilisez Hot Player, IBO Player ou TiviMate sur Smart TV.\n2. Saisissez votre Code d'activation MMTV ou vos identifiants Xtream Codes reçus (valables 12 Mois).\n3. Actualisez vos bouquets Live TV et VOD.\n4. Accédez immédiatement à beIN SPORTS, Diwan Sport, chaînes FR/AR et catalogues Netflix/Shahid en HD / 4K.",
  },
  {
    id: 'prod-mistar-iptv',
    slug: 'mi-star-iptv',
    name: 'Mi Star IPTV',
    shortTagline: '4K UHD · Live Sports · VOD · Multi-Appareils',
    category: 'iptv',
    categoryLabel: 'IPTV Smart TV · Android & 4K',
    brand: 'mistar',
    imageUrl: '/assets/aistudio/IMG-20261203-WA0008_1f863e55.jpg',
    badge: 'Nouveau',
    startingPriceUsdt: 10,
    isPopularHome: true,
    rating: 4.8,
    reviewsCount: 247,
    deliverySpeed: 'Instantanée (< 5 min)',
    warranty: '12 Mois · Serveurs Stables SD/HD/FHD/4K',
    description:
      "Découvrez Mi Star IPTV (12 Mois), l'abonnement optimisé pour les écrans Android Smart TV, Xiaomi Mi Box / Stick, Amazon Fire TV Stick et Smart TV Samsung/LG. Profitez de milliers de chaînes mondiales et sportives en direct (Ligue des Champions, championnats européens, PPV) ainsi que d'un catalogue VOD actualisé (films récents et séries avec sous-titres) propulsé par des serveurs stables Anti-Freeze en HD et 4K Ultra HD.",
    features: [
      'Formule annuelle 12 Mois · Activation par Xtream Codes API, lien M3U ou adresse MAC / Downloader',
      'Streaming adaptatif SD, HD, Full HD & 4K Ultra HD optimisé pour Xiaomi Mi Box, Android TV & FireStick',
      'Bouquets Live Sports, Divertissement, Info, Documentaires & Chaînes Jeunesse du monde entier',
      'Catalogue VOD régulièrement mis à jour : derniers films box-office et séries complètes multilingues',
      'Serveurs Anti-Freeze haute disponibilité compatibles Smart TV (Samsung/LG), Android, iOS, PC & boîtiers MAG',
    ],
    durations: [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: 10 }],
    accountTypes: [
      {
        id: '1-device',
        label: '1 Connexion Mi Star IPTV (12 Mois)',
        description:
          'Accès complet sur Android TV, Mi Box, Smart TV ou mobile, 1 écran à la fois · Renouvelable depuis votre compte',
        priceDelta: 0,
      },
      {
        id: '2-devices',
        label: '2 Connexions Multi-Écrans',
        description:
          'Profitez de Mi Star IPTV sur 2 appareils simultanément · Renouvelable depuis votre compte',
        priceDelta: 8,
      },
    ],
    specs: [
      { label: 'Durée', value: '12 Mois' },
      { label: 'Qualité', value: 'SD / HD / Full HD / 4K UHD' },
      { label: 'Activation', value: 'Xtream API · M3U · MAC / App' },
      { label: 'Compatibilité', value: 'Mi Box · Android TV · FireStick · Smart TV' },
    ],
    activationGuide:
      "1. Sur Android TV, Xiaomi Mi Box, FireStick ou Smart TV, ouvrez IPTV Smarters Pro, TiviMate, XCIPTV ou IBO Player (ou l'application Mi Star via Downloader).\n2. Choisissez « Connexion Xtream Codes API » ou importez le lien M3U / activez par MAC.\n3. Saisissez les identifiants Mi Star IPTV fournis (valables 12 Mois).\n4. Actualisez vos listes pour profiter du Sport Live, des chaînes TV et de la VOD 4K.",
  },
];

export function formatDurationLabel(months: number): string {
  if (months === 12) return '12 Mois';
  if (months === 24) return '24 Mois';
  if (months === 36) return '36 Mois';
  return `${months} Mois`;
}

export function resolveDurationOption(
  product: Product,
  _monthsOrId?: number | string
): ProductDurationOption {
  const annual =
    product.durations.find((d) => d.months === 12 || d.id === '12m') ??
    product.durations[0];
  if (annual) {
    return {
      ...annual,
      id: '12m',
      label: '12 Mois',
      months: 12,
    };
  }
  return {
    id: '12m',
    label: '12 Mois',
    months: 12,
    priceUsdt: product.startingPriceUsdt,
  };
}

export function buildStandardDurations(
  annualPriceUsdt: number
): ProductDurationOption[] {
  const price = Math.max(1, Math.round(annualPriceUsdt));
  return [{ id: '12m', label: '12 Mois', months: 12, priceUsdt: price }];
}

export const FAQ_ITEMS = [
  {
    question:
      'Quelle est la durée des abonnements IPTV et comment fonctionne le renouvellement ?',
    answer:
      'Tous nos abonnements (MovieTop IPTV, Shark IPTV 4K, Alpha ACs, Sonic TV, SmartX2 4K Ultra HD, Matador Pro, Xstream IPTV, MMTV et Mi Star IPTV) sont proposés en formule annuelle unique de 12 Mois avec renouvellement direct depuis votre Espace Client pour conserver vos réglages et favoris sans interruption.',
  },
  {
    question:
      'Quel abonnement IPTV 12 mois choisir pour le sport (beIN SPORTS, Diwan Sport, Sky) ou le cinéma 4K ?',
    answer:
      'Pour le sport premium (beIN SPORTS, Sky Sports, CANAL+) en Ultra HD 4K, Shark IPTV 4K (18 $/an) et Alpha ACs (26 $/an avec Shahid, Diwan Sport et Éducation) sont les plus complets. MMTV (10 $/an) inclut également beIN, Diwan Sport et VOD Netflix/Shahid, tandis que MovieTop IPTV (13 $/an), Sonic TV (12 $/an) et SmartX2 4K Ultra HD (16 $/an) excellent pour les films, séries et TV Live familiale.',
  },
  {
    question:
      'Quel est l’abonnement IPTV 12 mois le moins cher sur Maxxstram ?',
    answer:
      'Les formules annuelles les plus accessibles commencent à 10 $ pour 12 Mois complets avec Matador Pro, MMTV et Mi Star IPTV, suivies de Xstream IPTV à 11 $, Sonic TV à 12 $ et MovieTop IPTV à 13 $. Chaque forfait inclut 12 mois complets et un support 24/7.',
  },
  {
    question:
      'Quelles applications et appareils sont compatibles avec nos abonnements IPTV ?',
    answer:
      'Nos 9 services fonctionnent via Xtream Codes API, code d’activation ou lien M3U sur Smart TV (Samsung, LG, Android TV), Xiaomi Mi Box, Amazon Fire TV Stick, Apple TV, smartphones Android & iOS, PC/Mac (VLC) et boîtiers MAG avec IPTV Smarters Pro, TiviMate, XCIPTV ou IBO Player.',
  },
  {
    question: 'Comment fonctionne la livraison après mon paiement en $ ?',
    answer:
      "Après votre transfert Binance Pay ou BEP20 (BSC) ($) et l'envoi de votre capture d'écran de paiement, la vérification par l'administrateur prend 24 heures maximum sans jamais dépasser ce délai. Vos identifiants, votre guide d'activation et le chat direct sont ensuite débloqués dans votre Espace Client.",
  },
  {
    question: 'Quels réseaux et moyens de paiement acceptez-vous ?',
    answer:
      'Nous acceptons exclusivement les paiements sécurisés en $ via Binance Pay (QR Code ou Binance Pay ID) ainsi que sur le réseau BNB Smart Chain (BEP20 / BSC) sans frais cachés.',
  },
  {
    question: 'Puis-je utiliser un abonnement sur 2 écrans en simultané ?',
    answer:
      'Oui. Chaque abonnement propose au choix une formule 1 Connexion (utilisable sur plusieurs appareils, 1 écran actif à la fois) ou une option 2 Connexions Simultanées pour regarder sur deux écrans en même temps.',
  },
  {
    question: 'Les abonnements sont-ils garantis pendant les 12 mois ?',
    answer:
      'Oui, chaque abonnement 12 Mois inclut une garantie complète sur toute l’année ainsi qu’un support technique 24/7 via le Chat Admin intégré et le suivi des réclamations dans votre Espace Client.',
  },
];

export interface OrderPurchasedItem {
  productId: string;
  name: string;
  brand: BrandKey;
  durationLabel: string;
  accountTypeLabel: string;
  unitPriceUsdt: number;
  quantity: number;
}

export interface OrderActivationGuide {
  productName: string;
  durationLabel: string;
  accountTypeLabel: string;
  guideText: string;
  deliveredLogin?: string;
  deliveredSecret?: string;
}

export interface OrderChatMessage {
  id: string;
  sender: 'owner' | 'client' | 'system';
  text: string;
  timestamp: string;
  createdAtMs?: number;
  attachmentUrl?: string;
  guides?: OrderActivationGuide[];
}

export type OrderStatus =
  | 'En attente de preuve'
  | 'Vérification en cours'
  | 'Compte activé'
  | 'Livré';

export interface DemoOrder {
  id: string;
  date: string;
  customerName?: string;
  customerEmail?: string;
  customerContact?: string;
  customerPassword?: string;
  renewSubscriptionId?: string;
  promoCodeUsed?: string;
  itemsSummary: string;
  items?: OrderPurchasedItem[];
  subtotalUsdt?: number;
  discountUsdt?: number;
  totalUsdt: number;
  status: OrderStatus;
  paymentMethod: string;
  txReference?: string;
  proofImageUrl?: string;
  proofFileName?: string;
  chatUnlocked?: boolean;
  unreadForAdmin?: boolean;
  chatMessages?: OrderChatMessage[];
  deliveryNote: string;
}

export type ClientSubscriptionStatus =
  | 'En attente de validation'
  | 'Actif'
  | 'Expiré';

export interface ClientSubscription {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  brand: BrandKey;
  durationLabel: string;
  accountTypeLabel: string;
  unitPriceUsdt: number;
  purchasedAt: string;
  activatedAt?: string;
  expiresAt: string;
  lastRenewedAt?: string;
  status: ClientSubscriptionStatus;
  deliveredLogin?: string;
  deliveredSecret?: string;
  activationGuide?: string;
}

export interface ClientAccount {
  email: string;
  name: string;
  password: string;
  telegram: string;
  preferredNetwork: 'TRC20' | 'Binance Pay' | 'BEP20';
  createdAt: string;
  subscriptions: ClientSubscription[];
}

export type ComplaintCategory =
  | 'Coupure / Freeze'
  | 'Identifiants / Accès'
  | 'Chaînes / VOD manquantes'
  | 'Renouvellement'
  | 'Autre problème';

export type ComplaintStatus = 'Nouveau' | 'En cours' | 'Résolu';

export interface ClientComplaint {
  id: string;
  clientEmail: string;
  clientName: string;
  subscriptionId: string;
  orderId: string;
  productName: string;
  category: ComplaintCategory;
  subject: string;
  message: string;
  createdAt: string;
  status: ComplaintStatus;
  adminReply?: string;
  repliedAt?: string;
}

export const INITIAL_CLIENT_ACCOUNTS: ClientAccount[] = [
  {
    email: 'ahmed@nexora-client.io',
    name: 'Yassine Mansour',
    password: 'nexora123',
    telegram: '@yassine_nx',
    preferredNetwork: 'BEP20',
    createdAt: '2026-10-18T19:00:00.000Z',
    subscriptions: [
      {
        id: 'sub-nx84912-shark',
        orderId: 'NX-84912',
        productId: 'prod-shark-iptv',
        productName: 'Shark IPTV 4K',
        brand: 'shark',
        durationLabel: '12 Mois',
        accountTypeLabel: '1 Connexion Ultra HD 4K (Xtream / M3U)',
        unitPriceUsdt: 18,
        purchasedAt: '2026-11-24T14:20:00.000Z',
        activatedAt: '2026-11-24T14:22:00.000Z',
        expiresAt: '2027-11-24T14:22:00.000Z',
        status: 'Actif',
        deliveredLogin: 'shark_yassine_8491',
        deliveredSecret: 'SHK-4K-982144',
        activationGuide:
          "1. Ouvrez l'application Shark IPTV 4K ou IPTV Smarters Pro.\n2. Entrez votre identifiant et votre code ci-dessus.\n3. Cliquez sur Connecter pour profiter des chaînes 4K et de la VOD pendant 12 Mois.",
      },
      {
        id: 'sub-nx84912-alpha-acs',
        orderId: 'NX-84912',
        productId: 'prod-alpha-acs-iptv',
        productName: 'Alpha ACs',
        brand: 'alpha-acs',
        durationLabel: '12 Mois',
        accountTypeLabel: '1 Connexion / Code Alpha ACs (12 Mois)',
        unitPriceUsdt: 26,
        purchasedAt: '2026-11-24T14:20:00.000Z',
        activatedAt: '2026-11-24T14:22:00.000Z',
        expiresAt: '2027-11-24T14:22:00.000Z',
        status: 'Actif',
        deliveredLogin: 'alpha_yassine_acs',
        deliveredSecret: 'ACS-2026-77105',
        activationGuide:
          "1. Ouvrez l'application Alpha ACs sur votre TV ou téléphone.\n2. Saisissez le code Alpha ACs indiqué ci-dessus.\n3. Accédez instantanément à Shahid, Diwan Sport et aux contenus Éducation.",
      },
      {
        id: 'sub-nx84105-movietop',
        orderId: 'NX-84105',
        productId: 'prod-movietop-iptv',
        productName: 'MovieTop IPTV',
        brand: 'movietop',
        durationLabel: '12 Mois',
        accountTypeLabel: '1 Connexion (Xtream / M3U)',
        unitPriceUsdt: 13,
        purchasedAt: '2026-10-18T19:00:00.000Z',
        activatedAt: '2026-10-18T19:05:00.000Z',
        expiresAt: '2027-10-18T19:05:00.000Z',
        status: 'Actif',
        deliveredLogin: 'movietop_84105',
        deliveredSecret: 'MT-994120-VIP',
        activationGuide:
          "1. Ouvrez IPTV Smarters Pro / TiviMate.\n2. Connectez-vous via Xtream Codes avec votre identifiant et code.\n3. Profitez du catalogue cinéma, séries et TV Live pendant 12 Mois.",
      },
    ],
  },
];

export const INITIAL_DEMO_ORDERS: DemoOrder[] = [
  {
    id: 'NX-84912',
    date: '2026-11-24',
    customerName: 'Yassine Mansour',
    customerEmail: 'ahmed@nexora-client.io',
    customerContact: '@yassine_nx',
    itemsSummary: 'Shark IPTV 4K (12 Mois) · Alpha ACs (12 Mois)',
    items: [
      {
        productId: 'prod-shark-iptv',
        name: 'Shark IPTV 4K',
        brand: 'shark',
        durationLabel: '12 Mois',
        accountTypeLabel: '1 Connexion Ultra HD 4K (Xtream / M3U)',
        unitPriceUsdt: 18,
        quantity: 1,
      },
      {
        productId: 'prod-alpha-acs-iptv',
        name: 'Alpha ACs',
        brand: 'alpha-acs',
        durationLabel: '12 Mois',
        accountTypeLabel: '1 Connexion / Code Alpha ACs (12 Mois)',
        unitPriceUsdt: 26,
        quantity: 1,
      },
    ],
    subtotalUsdt: 44,
    discountUsdt: 0,
    totalUsdt: 44,
    status: 'Livré',
    paymentMethod: 'Binance Pay (QR Code)',
    proofFileName: 'binance-receipt-84912.png',
    chatUnlocked: true,
    chatMessages: [
      {
        id: 'm1',
        sender: 'owner',
        text: 'Bonjour Yassine ! Paiement Binance vérifié avec succès. Voici vos accès annuels (12 Mois) Shark IPTV 4K & Alpha ACs renouvelables depuis votre compte.',
        timestamp: '14:22',
      },
    ],
    deliveryNote: 'Identifiants Xtream 12 Mois envoyés sur ahmed@nexora-client.io',
  },
  {
    id: 'NX-84105',
    date: '2026-10-18',
    customerName: 'Yassine Mansour',
    customerEmail: 'ahmed@nexora-client.io',
    customerContact: '@yassine_nx',
    itemsSummary: 'MovieTop IPTV (12 Mois)',
    items: [
      {
        productId: 'prod-movietop-iptv',
        name: 'MovieTop IPTV',
        brand: 'movietop',
        durationLabel: '12 Mois',
        accountTypeLabel: '1 Connexion (Xtream / M3U)',
        unitPriceUsdt: 13,
        quantity: 1,
      },
    ],
    subtotalUsdt: 13,
    discountUsdt: 0,
    totalUsdt: 13,
    status: 'Livré',
    paymentMethod: 'BEP20 (BSC) ($)',
    chatUnlocked: true,
    chatMessages: [
      {
        id: 'm2',
        sender: 'owner',
        text: 'Votre abonnement MovieTop IPTV est désormais actif pour 12 Mois avec renouvellement direct sur votre compte !',
        timestamp: '19:05',
      },
    ],
    deliveryNote: 'Abonnement 12 Mois activé avec succès',
  },
];

export interface ChatbotMessage {
  id: string;
  sender: 'visitor' | 'admin' | 'system';
  text: string;
  timestamp: string;
}

export type ChatbotThreadStatus = 'Nouveau' | 'Répondu' | 'Résolu';

export interface ChatbotThread {
  id: string;
  visitorName: string;
  visitorContact?: string;
  status: ChatbotThreadStatus;
  createdAt: string;
  updatedAt: string;
  unreadForAdmin: boolean;
  unreadForVisitor: boolean;
  messages: ChatbotMessage[];
}

/**
 * Accepts either a Telegram URL (https://t.me/..., t.me/...),
 * a @username, or a phone number (+216..., 00216..., 216...)
 * and returns a valid clickable https://t.me/... link.
 */
export function normalizeTelegramHref(rawInput?: string | null): string {
  const raw = (rawInput ?? '').trim();
  if (!raw) {
    return 'https://t.me/Maxstram';
  }
  if (/^tg:\/\//i.test(raw)) {
    try {
      const normalizedProto = raw.replace(/^tg:\/\//i, 'https://tg.local/');
      const parsed = new URL(normalizedProto);
      const domain = parsed.searchParams.get('domain')?.trim();
      if (domain) {
        return `https://t.me/${domain.replace(/^@+/, '')}`;
      }
      const phone = parsed.searchParams.get('phone')?.trim();
      if (phone) {
        const cleanPhone = phone.replace(/[\s().-]+/g, '');
        return `https://t.me/${cleanPhone.startsWith('+') ? cleanPhone : `+${cleanPhone}`}`;
      }
      const invite = parsed.searchParams.get('invite')?.trim();
      if (invite) {
        return `https://t.me/+${invite.replace(/^\+/, '')}`;
      }
    } catch {
      // Fallback below
    }
  }
  if (/^https?:\/\//i.test(raw)) {
    return raw;
  }
  if (/^(t\.me|telegram\.me)\//i.test(raw)) {
    return `https://${raw}`;
  }
  if (raw.startsWith('@')) {
    const username = raw.replace(/^@+/, '').trim();
    return username
      ? `https://t.me/${username}`
      : 'https://t.me/Maxstram';
  }
  const compactPhone = raw.replace(/[\s().-]+/g, '');
  if (/^(\+|00)?\d{6,16}$/.test(compactPhone)) {
    const withPlus = compactPhone.startsWith('+')
      ? compactPhone
      : compactPhone.startsWith('00')
        ? `+${compactPhone.slice(2)}`
        : `+${compactPhone}`;
    return `https://t.me/${withPlus}`;
  }
  return `https://t.me/${raw.replace(/^\/+/, '')}`;
}

