// ============================================
// SUNUMARKET — Export Centralisé Firebase & Paiements
// ============================================

// Ré-exporter tous les modules
export * from './firebase-config.js';
export { default as WaveAPI, payerAvecWave, verifierEtTraiterPaiement } from './wave-api.js';
export { 
  default as OrangeMoneyAPI, 
  payerAvecOrangeMoney, 
  confirmerPaiementOrange,
  traiterWebhookOrange 
} from './orangemoney-api.js';

// ============ CONFIGURATION CENTRALISÉE ============

// Charger les variables d'environnement
const config = {
  firebase: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'VOTRE_API_KEY',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'sunumarket.firebaseapp.com',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'sunumarket',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'sunumarket.appspot.com',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '123456789',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:123456789:web:abc123def456'
  },
  wave: {
    apiKey: import.meta.env.VITE_WAVE_API_KEY || '',
    environment: import.meta.env.VITE_ENVIRONMENT || 'test'
  },
  orange: {
    clientId: import.meta.env.VITE_ORANGE_CLIENT_ID || '',
    clientSecret: import.meta.env.VITE_ORANGE_CLIENT_SECRET || '',
    environment: import.meta.env.VITE_ENVIRONMENT || 'test'
  }
};

// ============ FONCTIONS DE PAIEMENT ============

// Formater le prix
export function formaterPrix(montant) {
  return new Intl.NumberFormat('fr-SN', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0
  }).format(montant);
}

// Obtenir les prix des boosts
export const PRIX_BOOSTS = {
  7: 500,    // 7 jours
  14: 900,   // 14 jours
  30: 1500   // 30 jours
};

// Obtenir la liste des villes
export const VILLES = [
  'Dakar',
  'Pikine',
  'Guédiawaye',
  'Rufisque',
  'Thiès',
  'Mbour',
  'Saint-Louis',
  'Kaolack',
  'Ziguinchor',
  'Diourbel',
  'Louga',
  'Kolda',
  'Matam',
  'Tambacounda',
  'Kédougou'
];

// Obtenir les catégories
export const CATEGORIES = [
  { id: 'tous', nom: 'Tous', emoji: '🏷️' },
  { id: 'vehicules', nom: 'Véhicules', emoji: '🚗' },
  { id: 'immobilier', nom: 'Immobilier', emoji: '🏠' },
  { id: 'electronique', nom: 'Électronique', emoji: '📱' },
  { id: 'mobilier', nom: 'Mobilier', emoji: '🛋️' },
  { id: 'vetements', nom: 'Vêtements', emoji: '👕' },
  { id: 'alimentation', nom: 'Alimentation', emoji: '🍎' },
  { id: 'services', nom: 'Services', emoji: '🔧' },
  { id: 'loisirs', nom: 'Loisirs', emoji: '🎮' },
  { id: 'autres', nom: 'Autres', emoji: '📦' }
];

// ============ FONCTIONS UTILITAIRES ============

// Afficher une notification
function afficherNotification(message, type = 'info') {
  // Créer l'élément de notification
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <span class="notification-icon">
      ${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
    </span>
    <span class="notification-message">${message}</span>
  `;
  
  // Ajouter les styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3b82f6'};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    display: flex;
    align-items: center;
    gap: 10px;
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(notification);
  
  // Supprimer après 3 secondes
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Ajouter les animations CSS si elles n'existent pas
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
}

// ============ MIDDLEWARE AUTH ============

// Vérifier si l'utilisateur est connecté
export async function requireAuth() {
  const { auth, ecouterAuth } = await import('./firebase-config.js');
  
  return new Promise((resolve) => {
    ecouterAuth((user) => {
      if (user) {
        resolve(user);
      } else {
        // Rediriger vers la page de connexion
        window.location.href = '/connexion.html';
        resolve(null);
      }
    });
  });
}

// Vérifier si l'utilisateur est admin
export async function requireAdmin() {
  const user = await requireAuth();
  
  if (!user || user.role !== 'admin') {
    throw new Error('Accès non autorisé');
  }
  
  return user;
}

// ============ INITIALISATION ============

// Initialiser l'application
export async function initializeApp() {
  console.log('🔥 SUNUMARKET - Initialisation Firebase...');
  
  // Vérifier la configuration
  if (config.firebase.apiKey === 'VOTRE_API_KEY') {
    console.warn('⚠️ Firebase n\'est pas configuré! Veuillez remplir le fichier .env');
  }
  
  if (!config.wave.apiKey) {
    console.warn('⚠️ Wave API n\'est pas configuré');
  }
  
  if (!config.orange.clientId) {
    console.warn('⚠️ Orange Money n\'est pas configuré');
  }
  
  return config;
}

// Export de la configuration
export { config };
