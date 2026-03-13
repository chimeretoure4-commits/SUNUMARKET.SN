// ============================================
// SUNUMARKET — API Orange Money (Paiement mobile)
// ============================================

class OrangeMoneyAPI {
  constructor(clientId, clientSecret, environment = 'test') {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.environment = environment;
    this.baseURL = environment === 'production'
      ? 'https://api.orange.com/orange-money-webpay/v1'
      : 'https://api.orange.com/orange-money-webpay/test/v1';
    this.token = null;
    this.tokenExpiry = null;
    
    // URLs de callback
    this.urls = {
      return: window.location.origin + '/paiement/retour',
      cancel: window.location.origin + '/paiement/annuler',
      notify: window.location.origin + '/api/webhook/orange'
    };
  }

  // Obtenir le token d'accès OAuth
  async getToken() {
    // Vérifier si le token est encore valide
    if (this.token && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.token;
    }
    
    try {
      const credentials = btoa(`${this.clientId}:${this.clientSecret}`);
      
      const response = await fetch('https://api.orange.com/oauth/v2/token', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: 'grant_type=client_credentials'
      });
      
      const data = await response.json();
      
      if (response.ok) {
        this.token = data.access_token;
        // Définir l'expiration (avec une marge de sécurité de 5 minutes)
        this.tokenExpiry = new Date(Date.now() + (data.expires_in - 300) * 1000);
        return this.token;
      } else {
        console.error("Erreur token Orange:", data);
        return null;
      }
    } catch (error) {
      console.error("Erreur获取token Orange:", error);
      return null;
    }
  }

  // Initier un paiement
  async initierPaiement(montant, telephone, description, reference = null) {
    const token = await this.getToken();
    if (!token) {
      return { success: false, error: "Impossible d'obtenir le token" };
    }
    
    try {
      const response = await fetch(`${this.baseURL}/webpayment`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          merchant_key: this.clientId,
          amount: {
            value: montant,
            currency: 'XOF'
          },
          customer: {
            phone_number: telephone
          },
          order_id: reference || this.genererReference(),
          description: description,
          return_url: this.urls.return,
          cancel_url: this.urls.cancel,
          notif_url: this.urls.notify,
          request_token: true // Demander un token pour les paiements recurrentiels
        })
      });
      
      const data = await response.json();
      
      if (response.ok || data.status === 'pending') {
        return {
          success: true,
          token: data.token,
          paymentUrl: data.payment_url,
          orderId: data.order_id,
          data: data
        };
      } else {
        return {
          success: false,
          error: data.message || 'Erreur lors de la création du paiement',
          code: data.status
        };
      }
    } catch (error) {
      console.error("Erreur paiement Orange:", error);
      return { success: false, error: error.message };
    }
  }

  // Confirmer un paiement (après que l'utilisateur ait entré son code PIN)
  async confirmerPaiement(token, phoneNumber) {
    const accessToken = await this.getToken();
    if (!accessToken) {
      return { success: false, error: "Impossible d'obtenir le token" };
    }
    
    try {
      const response = await fetch(`${this.baseURL}/confirm`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token: token,
          phone_number: phoneNumber
        })
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        statut: data.status,
        transactionId: data.transaction_id,
        data: data
      };
    } catch (error) {
      console.error("Erreur confirmation Orange:", error);
      return { success: false, error: error.message };
    }
  }

  // Vérifier le statut d'une transaction
  async verifierTransaction(transactionId) {
    const token = await this.getToken();
    if (!token) {
      return { success: false, error: "Impossible d'obtenir le token" };
    }
    
    try {
      const response = await fetch(`${this.baseURL}/transactionstatus/${transactionId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        statut: data.status,
        montant: data.amount?.value,
        customer: data.customer,
        transactionId: data.transaction_id,
        createdAt: data.transaction_date
      };
    } catch (error) {
      console.error("Erreur vérification Orange:", error);
      return { success: false, error: error.message };
    }
  }

  // Vérifier le statut par order_id
  async verifierTransactionParOrderId(orderId) {
    const token = await this.getToken();
    if (!token) {
      return { success: false, error: "Impossible d'obtenir le token" };
    }
    
    try {
      const response = await fetch(`${this.baseURL}/orderstatus/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        statut: data.status,
        amount: data.amount,
        data: data
      };
    } catch (error) {
      console.error("Erreur vérification Orange:", error);
      return { success: false, error: error.message };
    }
  }

  // Annuler une transaction
  async annulerTransaction(transactionId) {
    const token = await this.getToken();
    if (!token) {
      return { success: false, error: "Impossible d'obtenir le token" };
    }
    
    try {
      const response = await fetch(`${this.baseURL}/reverse/${transactionId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        data: data
      };
    } catch (error) {
      console.error("Erreur annulation Orange:", error);
      return { success: false, error: error.message };
    }
  }

  // Générer une référence unique
  genererReference() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 10);
    return `SUNU-${timestamp}-${random}`.toUpperCase();
  }

  // Formater le numéro de téléphone pour Orange
  static formaterTelephone(telephone) {
    let tel = telephone.replace(/\s/g, '').replace(/[-]/g, '');
    
    if (tel.startsWith('+')) {
      tel = tel.substring(1);
    }
    
    if (tel.startsWith('221')) {
      return tel;
    }
    
    if (tel.startsWith('0')) {
      return '221' + tel.substring(1);
    }
    
    return '221' + tel;
  }
}

// ============ FONCTIONS UTILITAIRES ============

// Sauvegarder un paiement Orange en attente
async function sauvegarderPaiementOrangeEnAttente(paiementData) {
  try {
    const { db, addDoc, collection, serverTimestamp } = await import('./firebase-config.js');
    
    const docRef = await addDoc(collection(db, "paiements_orange_en_attente"), {
      ...paiementData,
      createdAt: serverTimestamp()
    });
    
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error("Erreur sauvegarde paiement Orange:", error);
    return { success: false, error: error.message };
  }
}

// Payer avec Orange Money - Fonction principale
async function payerAvecOrangeMoney(montant, telephone, produitId, type = 'boost', duree = 7) {
  // Initialiser l'API Orange avec vos identifiants
  const orange = new OrangeMoneyAPI('VOTRE_CLIENT_ID', 'VOTRE_CLIENT_SECRET', 'test');
  
  // Formater le téléphone
  const telephoneFormat = OrangeMoneyAPI.formaterTelephone(telephone);
  
  // Générer une référence
  const reference = orange.genererReference();
  
  // Créer la description
  const descriptions = {
    'boost': `🚀 Boost annonce SUNUMARKET - ${duree} jours`,
    'premium': `⭐ Premium Boutique SUNUMARKET`,
    'achat': `🛒 Achat produit SUNUMARKET`
  };
  const description = descriptions[type] || 'Paiement SUNUMARKET';
  
  // Créer le paiement
  const resultat = await orange.initierPaiement(
    montant,
    telephoneFormat,
    description,
    reference
  );
  
  if (resultat.success) {
    // Sauvegarder en attente
    await sauvegarderPaiementOrangeEnAttente({
      token: resultat.token,
      orderId: resultat.orderId,
      montant: montant,
      telephone: telephoneFormat,
      type: type,
      produitId: produitId,
      duree: duree,
      statut: 'en_cours'
    });
    
    // Stocker le token pour la confirmation
    sessionStorage.setItem('orange_payment_token', resultat.token);
    sessionStorage.setItem('orange_payment_phone', telephoneFormat);
    
    // Rediriger vers Orange Money
    window.location.href = resultat.paymentUrl;
    
    return { success: true, redirectUrl: resultat.paymentUrl };
  } else {
    return { 
      success: false, 
      error: resultat.error || 'Erreur lors de la création du paiement' 
    };
  }
}

// Confirmer le paiement Orange (appelé après la redirection)
async function confirmerPaiementOrange() {
  const token = sessionStorage.getItem('orange_payment_token');
  const phone = sessionStorage.getItem('orange_payment_phone');
  
  if (!token) {
    return { success: false, error: "Token de paiement non trouvé" };
  }
  
  const orange = new OrangeMoneyAPI('VOTRE_CLIENT_ID', 'VOTRE_CLIENT_SECRET', 'test');
  const resultat = await orange.confirmerPaiement(token, phone);
  
  // Nettoyer le sessionStorage
  sessionStorage.removeItem('orange_payment_token');
  sessionStorage.removeItem('orange_payment_phone');
  
  return resultat;
}

// Traiter le webhook Orange Money
async function traiterWebhookOrange(body) {
  const { status, order_id, transaction_id, amount } = body;
  
  // Mettre à jour le statut du paiement
  const { db, query, where, getDocs, updateDoc, doc } = await import('./firebase-config.js');
  
  const q = query(
    collection(db, "paiements_orange_en_attente"),
    where("orderId", "==", order_id)
  );
  
  const snapshot = await getDocs(q);
  
  if (!snapshot.empty) {
    const paiementDoc = snapshot.docs[0];
    const paiementData = paiementDoc.data();
    
    let nouveauStatut = 'en_attente';
    if (status === 'SUCCESS') {
      nouveauStatut = 'succes';
      
      // Activer le boost si applicable
      if (paiementData.type === 'boost' && paiementData.produitId) {
        const { activerBoost } = await import('./firebase-config.js');
        await activerBoost(paiementData.produitId, paiementData.duree || 7, amount);
      }
    } else if (status === 'FAILED' || status === 'CANCELLED') {
      nouveauStatut = 'echoue';
    }
    
    await updateDoc(doc(db, "paiements_orange_en_attente", paiementDoc.id), {
      statut: nouveauStatut,
      transactionId: transaction_id,
      updatedAt: new Date()
    });
    
    return { success: true, statut: nouveauStatut };
  }
  
  return { success: false, error: "Paiement non trouvé" };
}

// Export par défaut
export default OrangeMoneyAPI;
export {
  OrangeMoneyAPI,
  payerAvecOrangeMoney,
  confirmerPaiementOrange,
  traiterWebhookOrange,
  sauvegarderPaiementOrangeEnAttente
};
