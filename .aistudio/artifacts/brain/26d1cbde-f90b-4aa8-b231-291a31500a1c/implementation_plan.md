# Système d'Affiliation, Vente en Gros & Boutique Neutre (White-Label)

Un système complet de partenariat commercial à deux volets — **Affiliation par Code Promo (retrait Binance ≥ 50 USDT)** et **Achat en Gros avec Génération Automatique de Boutique Neutre** — entièrement contrôlé et activé par l'Administrateur principal.

---

## Décisions Confirmées & Paramètres Clés

> [!IMPORTANT]
> Toutes les règles métier ci-dessous intègrent vos choix confirmés lors de l'étape de cadrage :

- **Commission & Remise Code Promo (Configurable par partenaire)** : Lors de l'approbation ou de l'édition d'un partenaire, l'Administrateur définit librement le **taux de commission du commercial (%)** ainsi que la **remise offerte à l'acheteur (%)** liée à son code promo unique.
- **Schéma de Remise En Gros (Configuré manuellement par l'Admin)** : L'Administrateur crée, modifie ou supprime librement les paliers de quantité et leurs pourcentages de réduction (ex. quantité minimale → % de remise) depuis le panneau Admin.
- **Encaissement Direct sur Boutique Neutre** : Chaque partenaire configure son propre **Binance Pay ID**, **adresse USDT TRC20**, **QR Codes** et contacts dans son espace ; ses clients le paient directement sans passer par la caisse du site principal.
- **Autonomie Complète du Partenaire sur sa Boutique Neutre** : Le partenaire choisit le **nom commercial neutre** de sa boutique, fixe ses **prix de vente (USDT)** pour chaque abonnement acheté en gros, et gère/active les commandes de ses propres clients.

---

## 1. Vue d'Ensemble & Concept Produit

### Objectif
Permettre à des commerciaux et revendeurs approuvés de travailler avec la plateforme selon deux modes complémentaires au sein d'un même espace partenaire :
1. **Mode Commercial (Code Promo & Commission)** : Le partenaire partage son code promo unique sur le site principal. Chaque vente validée alimente son portefeuille de commission en USDT, déblocable vers Binance dès **50 USDT**.
2. **Mode Revendeur En Gros (Boutique Neutre White-Label)** : Le partenaire achète des lots d'abonnements 1 An à tarif dégressif. Le système génère automatiquement un **lien de boutique neutre sans aucune mention de la marque principale**, n'affichant que les produits achetés en gros par ce partenaire, à ses prix et avec ses moyens de paiement.

### Parcours de Validation Admin (Sécurité)
- **Aucune activation automatique** : Toute demande d'ouverture de compte partenaire reste bloquée en statut `En attente` jusqu'à validation explicite par l'Administrateur.
- **Contrôle financier anti-fraude** : Les commissions des codes promo restent `En attente` tant que l'Admin n'a pas vérifié la preuve de paiement Binance et activé l'abonnement du client. De même, le stock en gros n'est crédité qu'après confirmation du paiement en gros par l'Admin.

---

## 2. Expérience Utilisateur & Design Visuel

### A. Parcours Clés

1. **Demande & Accès Partenaire (`/partenaire` ou Espace Affilié)**
   - Un visiteur remplit le formulaire de candidature partenaire (Nom complet, Email, Mot de passe, Telegram/WhatsApp, Binance Pay ID / TRC20, Nom commercial souhaité).
   - Avant approbation : écran d'attente clair indiquant que le dossier est en cours de révision par l'Administrateur.
   - Après approbation Admin : le partenaire se connecte et accède à son **Tableau de Bord Partenaire** à barre latérale modulaire.

2. **Espace Partenaire — 5 Modules Structurés**
   - **Vue d'ensemble & Code Promo** : Affiche le code promo généré automatiquement (copie en 1 clic), le taux de commission et la remise client attribués par l'Admin, ainsi que les statistiques de ventes et le lien direct vers sa boutique neutre.
   - **Portefeuille & Retrait Binance (Min. 50 USDT)** : Affiche le solde `En attente`, le solde `Disponible`, le total déjà retiré, une barre de progression vers le seuil de **50 USDT**, et le formulaire de demande de retrait vers Binance (désactivé sous 50 USDT avec indication précise du montant manquant).
   - **Achat En Gros (Pack Revendeur)** : Le partenaire sélectionne un ou plusieurs abonnements 1 An et leurs quantités. Le calculateur applique automatiquement le palier de remise configuré par l'Admin, génère une commande en gros à régler à l'Admin via Binance, et permet d'envoyer la capture de paiement.
   - **Ma Boutique Neutre & Tarifs** : Personnalisation du nom de la boutique neutre, sous-titre, prix de vente unitaires (USDT) pour chaque abonnement disponible en stock, et configuration des propres coordonnées Binance Pay / TRC20 / QR Codes du partenaire.
   - **Commandes & Activations Clients (Mini-Admin)** : Liste toutes les commandes passées via son lien neutre. Le partenaire inspecte la capture de paiement envoyée par son client, discute avec lui dans le chat intégré, et clique sur **Valider & Activer** (ce qui déduit 1 unité de son stock en gros et délivre les identifiants/guides au client).

3. **Boutique Neutre White-Label (Lien Généré Neutre)**
   - Accessible via une route dédiée isolée utilisant le slug unique du partenaire.
   - **Isolation visuelle totale** : L'en-tête et le pied de page de la marque principale sont masqués ; la page affiche uniquement une navigation minimaliste avec le **nom commercial choisi par le partenaire**, son panier isolé et ses propres contacts.
   - **Catalogue dynamique filtré** : Affiche exclusivement les abonnements pour lesquels le partenaire dispose d'un stock en gros `> 0` (si un service atteint `0`, il est automatiquement masqué ou marqué indisponible jusqu'au prochain réapprovisionnement en gros).
   - **Tunnel de commande isolé** : Le client final passe commande, paie sur le Binance Pay ID / QR Code / TRC20 du partenaire, téléverse sa capture et discute directement avec le partenaire pour recevoir son activation.

4. **Supervision Administrateur Principal (Nouveaux Modules dans l'Admin)**
   - **Partenaires & Candidatures** : Approuver/refuser les demandes, modifier pour chaque partenaire son pourcentage de commission, sa remise promo client, son code promo, et activer/suspendre son compte ou sa boutique neutre.
   - **Paliers En Gros & Commandes Revendeurs** : Éditeur dynamique pour définir les paliers de remise par quantité (ex. ajouter/modifier/supprimer un palier `Min. unités` → `% remise`), et validation des preuves de paiement des commandes en gros pour créditer le stock des partenaires.
   - **Retraits Binance (≥ 50 USDT)** : File d'attente des demandes de retrait des commerciaux avec vérification du solde, champ de référence de transaction (TXID) et validation du paiement.

### B. Identité Visuelle & Ergonomie
- **Cohérence du Thème Sombre Existant** : Les espaces Admin et Partenaire conservent la charte sombre actuelle (`#070617` fond principal, `#0D0B24` surfaces, `#8B5CF6` violet d'action, `#10B981` vert actif, `#F59E0B` or Binance) avec typographie `Plus Jakarta Sans` pour les titres, `DM Sans` pour le corps et `JetBrains Mono` (`tabular-nums`) pour tous les montants USDT, compteurs et pourcentages.
- **Identité de la Boutique Neutre** : Palette neutre sombre ardoise (`#090D16` / `#111827`) avec accent sobre configuré sans aucun élément visuel ni texte lié à la marque principale, garantissant une expérience 100 % marque blanche.
- **Clarté & Discipline Visuelle** : Séparation nette entre métadonnées textuelles (séparées par `·`) et contrôles interactifs (onglets, boutons d'action), sans empilement de badges décoratifs ni cartes imbriquées excessives.

---

## 3. Décisions Produit & Compromis

- **Stockage Unifié Côté Client (`StoreContext` + `localStorage`)** :
  - *Approche choisie* : Étendre le contexte applicatif et la persistance locale existante avec de nouvelles collections versionnées (partenaires, paliers en gros, commandes en gros, retraits, commandes neutres).
  - *Pourquoi* : Cohérence totale avec le reste de la boutique déjà opérationnelle sans introduire de rupture ni dépendance serveur externe non demandée ; toutes les interactions entre Boutique principale, Boutique neutre, Espace Partenaire et Panneau Admin restent synchronisées en temps réel dans le navigateur.
- **Isolation Complète du Panier & des Commandes Neutres** :
  - *Approche choisie* : Utiliser un état de panier dédié au contexte de la boutique neutre visitée plutôt que le panier principal.
  - *Pourquoi* : Évite de mélanger des produits du site principal et ceux d'un revendeur dans un même paiement alors que les destinataires Binance sont différents.
- **Validation des Commissions Uniquement à l'Activation** :
  - *Approche choisie* : Créditer `pendingCommissionUsdt` lors du dépôt de preuve, puis transférer vers `availableCommissionUsdt` uniquement au clic Admin `Valider & envoyer guides`.
  - *Pourquoi* : Empêche qu'un utilisateur simule un panier ou envoie une fausse preuve pour atteindre artificiellement les 50 USDT retirables.

---

## 4. Architecture Technique & Stratégie de Données

### Diagramme d'Architecture & Flux

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ADMINISTRATION PRINCIPALE                       │
│  • Approuve les comptes Partenaires & fixe (% Commission / % Remise)   │
│  • Définit manuellement les Paliers En Gros (Quantité → % Réduction)   │
│  • Valide commandes principales → débloque Commissions (≥ 50 USDT)     │
│  • Valide achats En Gros → crédite Stock Revendeur du Partenaire        │
│  • Traite les demandes de Retrait Binance des Partenaires               │
└───────────────┬─────────────────────────────────────────┬───────────────┘
                │                                         │
                ▼                                         ▼
┌───────────────────────────────┐         ┌───────────────────────────────┐
│     BOUTIQUE PRINCIPALE       │         │      ESPACE PARTENAIRE        │
│  • Saisie Code Promo au       │         │  • Code Promo & Stats         │
│    Panier / Checkout          │         │  • Portefeuille & Retrait     │
│  • Lie la commande au         │         │    Binance (Min. 50 USDT)     │
│    Partenaire correspondant   │         │  • Achat En Gros (Paliers)    │
└───────────────┬───────────────┘         │  • Config Boutique Neutre     │
                │                         │    (Nom, Prix, Binance)       │
                │ Commission calculée     │  • Mini-Admin Commandes       │
                └────────────────────────►│    (Preuves, Chat, Activation)│
                                          └───────────────┬───────────────┘
                                                          │
                                                          │ Génère lien neutre
                                                          ▼
                                          ┌───────────────────────────────┐
                                          │    BOUTIQUE NEUTRE ISOLÉE     │
                                          │  • Zéro mention marque mère   │
                                          │  • Uniquement stock En Gros   │
                                          │    du Partenaire (> 0)        │
                                          │  • Paiement direct vers le    │
                                          │    Binance du Partenaire      │
                                          └───────────────────────────────┘
```

### Modèle de Données & États Clés
- **Partenaire (`AffiliatePartner`)** : Identifiant, nom, email, mot de passe, contact, statut (`En attente` | `Approuvé` | `Suspendu`), `promoCode`, `commissionRatePct`, `customerDiscountPct`, soldes (`pendingUsdt`, `availableUsdt`, `withdrawnUsdt`), configuration boutique neutre (`storeSlug`, `storeName`, `binancePayId`, `trc20Address`, `qrUrls`), et `wholesaleStock` (quantités par produit + prix de vente personnalisé par produit).
- **Palier En Gros (`WholesaleTier`)** : Liste configurable par l'Admin (`id`, `minQuantity`, `discountPct`, `label`).
- **Commande En Gros (`WholesaleOrder`)** : Enregistre le partenaire, les articles/quantités commandés, le palier appliqué, le total remisé, la preuve Binance et le statut (`En attente de preuve` | `Vérification en cours` | `Crédité`).
- **Demande de Retrait (`AffiliateWithdrawal`)** : Montant (`≥ 50 USDT`), réseau (`Binance Pay` | `TRC20`), adresse de destination, statut (`En attente` | `Payé` | `Refusé`), référence TXID.
- **Commande Boutique Neutre (`ResellerOrder`)** : Liée au `partnerId` et `storeSlug`, stocke l'acheteur, l'article, le prix fixé par le partenaire, la preuve de paiement vers le partenaire, le fil de chat direct entre client et partenaire, et déclenche à l'activation la décrémentation atomique `-1` du stock en gros du partenaire.

### Interactions Clés & Règles de Gestion
- **Calcul Promo au Checkout Principal** : En plus des codes globaux existants, `applyPromoCode` reconnaît dynamiquement tout `promoCode` d'un partenaire `Approuvé`, applique la remise `customerDiscountPct` définie pour ce partenaire et attache `affiliatePartnerId` + `commissionRatePct` à la commande.
- **Calcul En Gros Dynamique** : Dans le module d'achat en gros, la somme totale des unités commandées sélectionne automatiquement le palier `WholesaleTier` le plus élevé dont `totalQty >= minQuantity`, affichant en direct l'économie réalisée avant paiement.
- **Masquage Conditionnel du Layout Global** : Un composant enveloppant vérifie la route courante ; sur les routes de boutique neutre, la barre de navigation et le pied de page principaux ne sont pas rendus afin d'assurer l'isolation totale White-Label.
