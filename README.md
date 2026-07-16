# 🏠 Dar Control — Application de Gestion du Foyer

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue.svg)

**Le centre de contrôle complet pour gérer votre foyer familial en Algérie** 🇩🇿

[Démo](#-démo) • [Installation](#-installation-locale) • [Déploiement](#-déploiement-gratuit) • [Fonctionnalités](#-fonctionnalités)

</div>

---

## 📖 Description

**Dar Control** est une application web moderne et élégante de gestion complète du foyer, optimisée pour l'Algérie (monnaie : Dinar Algérien - DZD). Elle permet de gérer :

- 💰 Budget familial et revenus
- 📄 Factures (mensuelles, trimestrielles, annuelles)
- 🛒 Courses hebdomadaires
- 🔄 Abonnements (Netflix, Spotify, etc.)
- 🚗 Véhicules (carburant, vidange, assurance)
- 👨‍👩‍👧‍👦 Membres de la famille
- 🎯 Objectifs d'épargne
- 📊 Statistiques détaillées

---

## ✨ Fonctionnalités

### 🚀 Assistant de Configuration (Premier lancement)
- Configuration guidée en 6 étapes
- Nombre d'adultes et enfants
- Revenus de chaque membre
- Budgets par catégorie
- Nombre de véhicules

### 📊 Tableau de Bord Intelligent
- Vue d'ensemble des finances
- Graphiques interactifs
- Progression des budgets
- Factures à payer
- Provision mensuelle automatique pour factures trimestrielles

### 💵 Gestion des Revenus
- Revenus multiples par membre
- Salaire, prime, freelance, retraite, allocation
- Calcul automatique mensuel/annuel

### 📄 Gestion des Factures
- Catégories : Internet, Téléphone, Électricité, Eau, Gaz, Loyer, etc.
- Fréquences : mensuel, trimestriel, semestriel, annuel
- Calcul automatique de provision mensuelle
- Répartition entre membres

### 🛒 Gestion des Courses
- Budget hebdomadaire
- Liste de courses avec catégories
- Produits favoris
- Suivi des dépenses

### 🎨 Design Premium
- Interface inspirée de Linear, Notion, Apple, Revolut
- Thème clair/sombre
- Animations fluides
- 100% responsive (mobile-first)

---

## 🛠 Technologies

| Technologie | Usage |
|-------------|-------|
| **Next.js 16** | Framework React fullstack |
| **TypeScript** | Typage statique |
| **PostgreSQL** | Base de données |
| **Drizzle ORM** | ORM moderne |
| **Tailwind CSS 4** | Styles |
| **Recharts** | Graphiques interactifs |
| **Lucide React** | Icônes |

---

## 💻 Installation Locale

### Prérequis

- **Node.js 18+** — [Télécharger](https://nodejs.org/)
- **PostgreSQL 14+** — [Télécharger](https://www.postgresql.org/download/)
- **Git** — [Télécharger](https://git-scm.com/)

### Étapes d'installation

```bash
# 1. Cloner le projet
git clone https://github.com/votre-username/dar-control.git
cd dar-control

# 2. Installer les dépendances
npm install

# 3. Créer la base de données PostgreSQL
psql -U postgres
CREATE DATABASE dar_control;
\q

# 4. Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos informations
```

### Configuration `.env`

Créez un fichier `.env` à la racine :

```env
DATABASE_URL=postgresql://postgres:votre_mot_de_passe@localhost:5432/dar_control
```

### Lancer l'application

```bash
# 5. Appliquer le schéma de base de données
npx drizzle-kit push

# 6. Lancer en mode développement
npm run dev

# 7. Ouvrir dans le navigateur
# http://localhost:3000
```

### Build de production

```bash
# Compiler pour la production
npm run build

# Lancer le serveur de production
npm run start
```

---

## 🚀 Déploiement Gratuit

### Option 1 : Vercel (Recommandé) ⭐

**Vercel** est la plateforme officielle de Next.js. Déploiement gratuit avec SSL.

#### Étapes :

1. **Créer un compte Vercel**
   - Aller sur [vercel.com](https://vercel.com)
   - Se connecter avec GitHub

2. **Importer le projet**
   - Cliquer sur "Add New Project"
   - Sélectionner votre repository GitHub
   - Cliquer sur "Import"

3. **Configurer la base de données**
   
   Utiliser **Neon** (PostgreSQL gratuit) :
   - Aller sur [neon.tech](https://neon.tech)
   - Créer un compte gratuit
   - Créer un nouveau projet
   - Copier l'URL de connexion

4. **Ajouter les variables d'environnement sur Vercel**
   - Dans les paramètres du projet Vercel
   - Onglet "Environment Variables"
   - Ajouter :
     ```
     DATABASE_URL = votre_url_neon
     ```

5. **Déployer**
   - Cliquer sur "Deploy"
   - Attendre 2-3 minutes
   - Votre app est en ligne ! 🎉

#### Commandes CLI (alternative) :

```bash
# Installer Vercel CLI
npm i -g vercel

# Se connecter
vercel login

# Déployer
vercel

# Déployer en production
vercel --prod
```

---

### Option 2 : Railway

**Railway** offre $5/mois gratuits avec PostgreSQL intégré.

1. Aller sur [railway.app](https://railway.app)
2. Se connecter avec GitHub
3. "New Project" → "Deploy from GitHub"
4. Sélectionner le repository
5. Ajouter un service PostgreSQL
6. Railway configure automatiquement `DATABASE_URL`
7. Déployer !

---

### Option 3 : Render

**Render** offre un hébergement gratuit (avec mise en veille après 15 min d'inactivité).

1. Aller sur [render.com](https://render.com)
2. Créer un "Web Service"
3. Connecter le repository GitHub
4. Configurer :
   - **Build Command** : `npm install && npm run build`
   - **Start Command** : `npm run start`
5. Ajouter la variable `DATABASE_URL`
6. Créer un service PostgreSQL gratuit sur Render

---

### Option 4 : Fly.io

**Fly.io** offre un hébergement gratuit avec PostgreSQL.

```bash
# Installer Fly CLI
curl -L https://fly.io/install.sh | sh

# Se connecter
fly auth login

# Lancer l'app
fly launch

# Créer PostgreSQL
fly postgres create

# Attacher la DB
fly postgres attach --app votre-app

# Déployer
fly deploy
```

---

## 🗄 Base de Données Gratuite (PostgreSQL)

| Service | Gratuit | Stockage | Notes |
|---------|---------|----------|-------|
| **Neon** | ✅ | 512 MB | Recommandé, serverless |
| **Supabase** | ✅ | 500 MB | Avec API REST |
| **Railway** | ✅ | $5/mois crédits | Facile |
| **ElephantSQL** | ✅ | 20 MB | Limité |
| **CockroachDB** | ✅ | 10 GB | Compatible PostgreSQL |

### Configuration Neon (Recommandé)

1. Créer un compte sur [neon.tech](https://neon.tech)
2. Créer un projet
3. Copier l'URL de connexion :
   ```
   postgresql://user:password@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
4. Utiliser cette URL comme `DATABASE_URL`

---

## 🧪 Tester l'Application

### Tests manuels

1. **Premier lancement**
   - Ouvrir l'application
   - Suivre l'assistant de configuration
   - Configurer votre foyer

2. **Ajouter des données**
   - Créer des factures
   - Ajouter des dépenses
   - Configurer des abonnements
   - Ajouter des véhicules

3. **Vérifier les calculs**
   - Le dashboard doit refléter les totaux
   - Les graphiques doivent s'afficher
   - Les provisions mensuelles doivent être calculées

### Tester en local avec Docker (optionnel)

```bash
# Lancer PostgreSQL avec Docker
docker run --name dar-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=dar_control \
  -p 5432:5432 \
  -d postgres:15

# Configurer .env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/dar_control

# Lancer l'app
npm run dev
```

---

## 📁 Structure du Projet

```
dar-control/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/                # API Routes
│   │   │   ├── bills/          # CRUD factures
│   │   │   ├── budgets/        # CRUD budgets
│   │   │   ├── expenses/       # CRUD dépenses
│   │   │   ├── groceries/      # CRUD courses
│   │   │   ├── household/      # Configuration foyer
│   │   │   ├── incomes/        # CRUD revenus
│   │   │   ├── members/        # CRUD membres
│   │   │   ├── notifications/  # CRUD notifications
│   │   │   ├── savings/        # CRUD épargne
│   │   │   ├── subscriptions/  # CRUD abonnements
│   │   │   ├── vehicle-logs/   # Historique véhicules
│   │   │   └── vehicles/       # CRUD véhicules
│   │   ├── globals.css         # Styles globaux
│   │   ├── layout.tsx          # Layout principal
│   │   └── page.tsx            # Page d'accueil
│   ├── components/
│   │   ├── views/              # Vues de l'application
│   │   │   ├── DashboardView.tsx
│   │   │   ├── BillsView.tsx
│   │   │   ├── GroceriesView.tsx
│   │   │   ├── SubscriptionsView.tsx
│   │   │   ├── VehiclesView.tsx
│   │   │   ├── MembersView.tsx
│   │   │   ├── BudgetsView.tsx
│   │   │   ├── SavingsView.tsx
│   │   │   ├── StatsView.tsx
│   │   │   └── IncomesView.tsx
│   │   ├── AppShell.tsx        # Shell principal
│   │   └── SetupWizard.tsx     # Assistant configuration
│   ├── db/
│   │   ├── index.ts            # Client Drizzle
│   │   └── schema.ts           # Schéma de la DB
│   └── lib/
│       └── utils.ts            # Utilitaires
├── .env                        # Variables d'environnement
├── drizzle.config.json         # Config Drizzle
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🔧 Commandes Utiles

```bash
# Développement
npm run dev           # Lancer en mode dev (http://localhost:3000)

# Production
npm run build         # Build de production
npm run start         # Lancer le serveur de production

# Base de données
npx drizzle-kit push  # Appliquer le schéma
npx drizzle-kit studio # Interface visuelle DB

# Qualité de code
npm run lint          # ESLint
npm run typecheck     # Vérification TypeScript
```

---

## 🌍 Localisation

L'application est entièrement en **français** et optimisée pour l'**Algérie** :

- Monnaie : **Dinar Algérien (DA / DZD)**
- Format des nombres : format français
- Catégories adaptées au contexte algérien

---

## 📱 Captures d'écran

### Tableau de bord
- Vue d'ensemble des finances
- Graphiques interactifs
- Progression des budgets

### Mode sombre
- Interface élégante en mode nuit
- Moins de fatigue oculaire

### Mobile
- Interface responsive
- Navigation par onglets en bas

---

## 🤝 Contribution

Les contributions sont les bienvenues !

1. Fork le projet
2. Créer une branche (`git checkout -b feature/amelioration`)
3. Commit (`git commit -m 'Ajout nouvelle fonctionnalité'`)
4. Push (`git push origin feature/amelioration`)
5. Ouvrir une Pull Request

---

## 📄 Licence

MIT License - Voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 👨‍💻 Auteur

Créé avec ❤️ pour les familles algériennes.

---

## 🙏 Remerciements

- [Next.js](https://nextjs.org/) - Framework React
- [Tailwind CSS](https://tailwindcss.com/) - Styles
- [Drizzle ORM](https://orm.drizzle.team/) - ORM
- [Recharts](https://recharts.org/) - Graphiques
- [Lucide](https://lucide.dev/) - Icônes

---

<div align="center">

**⭐ Si ce projet vous aide, n'hésitez pas à lui donner une étoile !**

</div>
