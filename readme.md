# 🛒 SUNUMARKET

> La marketplace locale du Sénégal — Acheter, Vendre, Grandir ensemble.

![Version](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-MIT-blue)
![Status](https://img.shields.io/badge/status-en%20développement-orange)

---

## 📋 Table des matières

- [À propos](#-à-propos)
- [Plan de croissance](#-plan-de-croissance)
- [Technologies](#-technologies)
- [Installation](#-installation)
- [Structure du projet](#-structure-du-projet)
- [Scripts disponibles](#-scripts-disponibles)
- [Variables d'environnement](#-variables-denvironnement)
- [Contribuer](#-contribuer)
- [Licence](#-licence)

---

## 🌍 À propos

**SUNUMARKET** est une plateforme e-commerce sénégalaise conçue pour connecter acheteurs et vendeurs locaux. Notre mission est de digitaliser le commerce local au Sénégal en offrant une expérience mobile-first, sécurisée et accessible à tous.

---

## 🚀 Plan de croissance

Notre stratégie repose sur **4 piliers** :

### 1. 📱 Expérience Client Optimisée
- Interface Mobile-First adaptée aux usages sénégalais
- Sécurité & Confiance (vérification des vendeurs, paiements sécurisés)

### 2. 📣 Stratégie Virale
- Marketing via **WhatsApp & Influenceurs** locaux
- Organisation d'**Événements Thématiques** (foires, promotions saisonnières)

### 3. 🏢 Collaboration Entreprises
- **Boutiques & Espaces Publicitaires** pour les commerçants
- **Abonnements Premium** avec fonctionnalités avancées

### 4. 💰 Monétisation Intelligente
- **Boosts Payants** pour mettre en avant les annonces
- **Publicités Locales** ciblées par région et catégorie

---

## 🛠 Technologies

| Couche | Technologie |
|--------|-------------|
| Frontend | React.js + Tailwind CSS |
| Backend | Node.js + Express |
| Base de données | MongoDB |
| Authentification | JWT + OAuth2 |
| Paiement | Wave, Orange Money, PayDunya |
| Hébergement | Vercel (front) + Railway (back) |
| Stockage fichiers | Cloudinary |

---

## ⚙️ Installation

### Prérequis

- [Node.js](https://nodejs.org/) v18+
- [npm](https://www.npmjs.com/) v9+ ou [yarn](https://yarnpkg.com/)
- [Git](https://git-scm.com/)

### Étapes

```bash
# 1. Cloner le dépôt
git clone https://github.com/votre-username/sunumarket.git

# 2. Aller dans le répertoire
cd sunumarket

# 3. Installer les dépendances
npm install

# 4. Copier le fichier d'environnement
cp .env.example .env

# 5. Lancer en développement
npm run dev
```

L'application sera disponible sur `http://localhost:3000`

---

## 📁 Structure du projet

```
sunumarket/
├── public/                  # Fichiers statiques
│   ├── favicon.ico
│   └── logo.png
├── src/
│   ├── assets/              # Images, icônes, fonts
│   ├── components/          # Composants réutilisables
│   │   ├── Navbar/
│   │   ├── ProductCard/
│   │   ├── SearchBar/
│   │   └── Footer/
│   ├── pages/               # Pages de l'application
│   │   ├── Home/
│   │   ├── ProductDetail/
│   │   ├── Seller/
│   │   ├── Cart/
│   │   └── Dashboard/
│   ├── services/            # Appels API
│   │   ├── api.js
│   │   ├── auth.service.js
│   │   └── product.service.js
│   ├── hooks/               # Custom React Hooks
│   ├── utils/               # Fonctions utilitaires
│   ├── App.jsx
│   └── main.jsx
├── docs/                    # Documentation
│   ├── API.md
│   ├── CONTRIBUTING.md
│   └── DEPLOYMENT.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 📜 Scripts disponibles

```bash
npm run dev       # Lancer en mode développement
npm run build     # Construire pour la production
npm run preview   # Prévisualiser le build
npm run lint      # Vérifier le code (ESLint)
npm run format    # Formater le code (Prettier)
npm run test      # Lancer les tests
```

---

## 🔐 Variables d'environnement

Copiez `.env.example` en `.env` et remplissez les valeurs :

```env
VITE_API_URL=http://localhost:5000/api
VITE_CLOUDINARY_URL=votre_url_cloudinary
VITE_WAVE_PUBLIC_KEY=votre_cle_wave
VITE_ORANGE_MONEY_KEY=votre_cle_orange_money
```

---

## 🤝 Contribuer

Les contributions sont les bienvenues ! Consultez [CONTRIBUTING.md](docs/CONTRIBUTING.md) pour les directives.

1. Forkez le projet
2. Créez votre branche (`git checkout -b feature/ma-fonctionnalite`)
3. Committez vos changements (`git commit -m 'feat: ajout de ma fonctionnalité'`)
4. Pushez la branche (`git push origin feature/ma-fonctionnalite`)
5. Ouvrez une Pull Request

---

## 📄 Licence

Distribué sous licence MIT. Voir [LICENSE](LICENSE) pour plus d'informations.

---

<div align="center">
  <strong>🇸🇳 Fait avec ❤️ au Sénégal</strong>
</div>