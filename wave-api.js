// ============================================
// SUNUMARKET — API Wave (Paiement mobile)
// ============================================

class WaveAPI {
  constructor(apiKey, environment = 'test') {
    this.apiKey = apiKey;
    this.environment = environment;
    this.baseURL = environment === 'production' 
      ? 'https://api.wave.com/v1' 
      : 'https://api.wave.com/v1/test';
    
    // URLs de callback
    this.urls = {
      success: window.location.origin + '/paiement/succes',
      error: window.location.origin + '/paiement/erreur'
    };
  }

  // Créer une session de paiement
  async creerPaiement(montant, telephone, description, metadata = {}) {
    try {
      const response = await fetch(`${this.baseURL}/checkout/sessions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: montant,
          currency: 'XOF',
          error_url: this.urls.error,
          success_url: this.urls.success,
          metadata: {
            telephone: telephone,
            description: description,
            ...metadata
          }
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        return {
          success: true,
          paymentUrl: data.payment_url,
          sessionId: data.id,
          data: data
        };
      } else {
        return {
          success: false,
          error: data.message || 'Erreur lors de la création du paiement',
          code: data.code
        };
      }
    } catch (error) {
      console.error("Erreur Wave création paiement:", error);
      return { success: false, error: error.message };
    }
  }

  // Vérifier le statut d'un paiement
  async verifierPaiement(sessionId) {
    try {
      const response = await fetch(`${this.baseURL}/checkout/sessions/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        statut: data.payment_status,
        montant: data.amount,
        reference: data.reference,
        customer: data.customer,
        metadata: data.metadata,
        createdAt: data.created_at,
        paidAt: data.paid_at
      };
    } catch (error) {
      console.error("Erreur Wave vérification:", error);
      return { success: false, error: error.message };
    }
  }

  // Lister les paiements
  async listerPaiements(limit = 25, startingAfter = null) {
    try {
      let url = `${this.baseURL}/payments?limit=${limit}`;
      if (startingAfter) {
        url += `&starting_after=${startingAfter}`;
      }
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        paiements: data.data || [],
        hasMore: data.has_more || false
      };
    } catch (error) {
      console.error("Erreur Wave liste paiements:", error);
      return { success: false, error: error.message };
    }
  }

  // Rembourser un paiement
  async remboursement(paymentId, montant = null, raison = null) {
    try {
      const body = {};
      if (montant) body.amount = montant;
      if (raison) body.reason = raison;
      
      const response = await fetch(`${this.baseURL}/refunds`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          payment_id: paymentId,
          ...body
        })
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        remboursement: data,
        error: data.message
      };
    } catch (error) {
      console.error("Erreur Wave remboursement:", error);
      return { success: false, error: error.message };
    }
  }

  // Vérifier la signature du webhook
  verifierSignature(signature, payload, webhookSecret) {
    // Implémenter la vérification de signature
    // Note: Vous devez stocker le webhook_secret séparément
    const crypto = window.crypto || window.msCrypto;
    const encoder = new TextEncoder();
    const keyData = encoder.encode(webhookSecret);
    const payloadData = encoder.encode(JSON.stringify(payload));
    
    // Cette vérification doit être faite côté serveur pour plus de sécurité
    console.log("Vérification signature webhook:", { signature, payload });
    return true;
  }

  // Formater le numéro de téléphone pour Wave
  static formaterTelephone(telephone) {
    // Enlever tous les espaces et caractères spéciaux
    let tel = telephone.replace(/\s/g, '').replace(/[-]/g, '');
    
    // Si ça commence par +, enlève-le
    if (tel.startsWith('+')) {
      tel = tel.substring(1);
    }
    
    // Si ça commence par 221, garder tel quel
    if (tel.startsWith('221')) {
      return tel;
    }
    
    // Si ça commence par 0, remplacer par 221
    if (tel.startsWith('0')) {
      return '221' + tel.substring(1);
    }
    
    // Sinon ajouter 221
    return '221' + tel;
  }
}

// ============ FONCTIONS UTILITAIRES ============

// Sauvegarder un paiement en attente
async function sauvegarderPaiementEnAttente(paiementData) {
  try {
    const { db, addDoc, collection, serverTimestamp } = await import('./firebase-config.js');
    
    const docRef = await addDoc(collection(db, "paiements_en_attente"), {
      ...paiementData,
      createdAt: serverTimestamp()
    });
    
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error("Erreur sauvegarde paiement:", error);
    return { success: false, error: error.message };
  }
}

// Mettre à jour le statut d'un paiement en attente
async function mettreAJourStatutPaiement(paiementId, statut, donneesSupplementaires = {}) {
  try {
    const { db, updateDoc, doc } = await import('./firebase-config.js');
    
    await updateDoc(doc(db, "paiements_en_attente", paiementId), {
      statut: statut,
      ...donneesSupplementaires,
      updatedAt: new Date()
    });
    
    return { success: true };
  } catch (error) {
    console.error("Erreur mise à jour paiement:", error);
    return { success: false, error: error.message };
  }
}

// Payer avec Wave - Fonction principale
async function payerAvecWave(montant, telephone, produitId, type = 'boost', duree = 7) {
  // Initialiser l'API Wave avec votre clé
  const wave = new WaveAPI('VOTRE_CLE_API_WAVE', 'test');
  
  // Formater le téléphone
  const telephoneFormat = WaveAPI.formaterTelephone(telephone);
  
  // Créer la description
  const descriptions = {
    'boost': `🚀 Boost annonce SUNUMARKET - ${duree} jours`,
    'premium': `⭐ Premium Boutique SUNUMARKET`,
    'achat': `🛒 Achat produit SUNUMARKET`
  };
  const description = descriptions[type] || 'Paiement SUNUMARKET';
  
  // Créer le paiement
  const resultat = await wave.creerPaiement(
    montant,
    telephoneFormat,
    description,
    {
      type: type,
      produitId: produitId,
      duree: duree,
      utilisateurId: auth?.currentUser?.uid
    }
  );
  
  if (resultat.success) {
    // Sauvegarder en attente
    await sauvegarderPaiementEnAttente({
      sessionId: resultat.sessionId,
      montant: montant,
      telephone: telephoneFormat,
      type: type,
      produitId: produitId,
      duree: duree,
      statut: 'en_cours'
    });
    
    // Rediriger vers Wave
    window.location.href = resultat.paymentUrl;
    
    return { success: true, redirectUrl: resultat.paymentUrl };
  } else {
    return { 
      success: false, 
      error: resultat.error || 'Erreur lors de la création du paiement' 
    };
  }
}

// Vérifier et traiter un paiement
async function verifierEtTraiterPaiement(sessionId) {
  const wave = new WaveAPI('VOTRE_CLE_API_WAVE', 'test');
  
  const resultat = await wave.verifierPaiement(sessionId);
  
  if (resultat.success && resultat.statut === 'completed') {
    // Le paiement a réussi
    const { type, produitId, duree } = resultat.metadata || {};
    
    // Activer le boost si c'est un boost
    if (type === 'boost' && produitId) {
      const { activerBoost, mettreAJourTransaction } = await import('./firebase-config.js');
      await activerBoost(produitId, duree || 7, resultat.montant);
    }
    
    // Mettre à jour le statut du paiement en attente
    await mettreAJourStatutPaiement(sessionId, 'complete', {
      paidAt: resultat.paidAt,
      reference: resultat.reference
    });
    
    return { success: true, type: type };
  }
  
  return { success: false, statut: resultat.statut };
}

// Export par défaut
export default WaveAPI;
export {
  WaveAPI,
  payerAvecWave,
  verifierEtTraiterPaiement,
  sauvegarderPaiementEnAttente,
  mettreAJourStatutPaiement
};
