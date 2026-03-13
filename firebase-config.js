// ============================================
// SUNUMARKET — Firebase Configuration
// Base de données et Authentication
// ============================================

// Import Firebase depuis CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getFirestore, collection, addDoc, getDocs, getDoc, query, where, orderBy, 
  updateDoc, doc, deleteDoc, onSnapshot, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { 
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, 
  signOut, onAuthStateChanged, updateProfile, sendPasswordResetEmail 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// Configuration Firebase -Vos identifiants Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBI0lO59MbFCMDd9Wghkj0ub6gB9XSC_Dg",
  authDomain: "sunumarket-senegal.firebaseapp.com",
  projectId: "sunumarket-senegal",
  storageBucket: "sunumarket-senegal.firebasestorage.app",
  messagingSenderId: "338890987654",
  appId: "1:338890987654:web:f4f21e4c63131022ab5907",
  measurementId: "G-N2YM5GRMGB"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// ============ AUTHENTIFICATION ============

// Inscription utilisateur
async function inscriptionUtilisateur(email, password, nom, telephone, role = "acheteur") {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Mettre à jour le profil
    await updateProfile(user, { displayName: nom });
    
    // Créer le document utilisateur dans Firestore
    await addDoc(collection(db, "users"), {
      uid: user.uid,
      nom: nom,
      email: email,
      telephone: telephone,
      role: role,
      dateInscription: serverTimestamp(),
      soldeWave: 0,
      soldeOM: 0,
      avatar: null,
      boutiqueId: null
    });
    
    return { success: true, user: user };
  } catch (error) {
    console.error("Erreur inscription:", error);
    return { success: false, error: error.message };
  }
}

// Connexion utilisateur
async function connexionUtilisateur(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error("Erreur connexion:", error);
    return { success: false, error: error.message };
  }
}

// Déconnexion
async function deconnexionUtilisateur() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error("Erreur déconnexion:", error);
    return { success: false, error: error.message };
  }
}

// Écouter les changements d'état auth
function ecouterAuth(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Récupérer les données utilisateur depuis Firestore
      const userData = await getDonneesUtilisateur(user.uid);
      callback({ ...user, ...userData });
    } else {
      callback(null);
    }
  });
}

// Obtenir les données utilisateur
async function getDonneesUtilisateur(uid) {
  try {
    const q = query(collection(db, "users"), where("uid", "==", uid));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      return snapshot.docs[0].data();
    }
    return null;
  } catch (error) {
    console.error("Erreur récupération utilisateur:", error);
    return null;
  }
}

// Réinitialiser mot de passe
async function reinitialiserMotDePasse(email) {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    console.error("Erreur reset password:", error);
    return { success: false, error: error.message };
  }
}

// ============ PRODUITS ============

// Ajouter un produit
async function ajouterProduit(produit) {
  try {
    const user = auth.currentUser;
    const docRef = await addDoc(collection(db, "produits"), {
      ...produit,
      vendeurId: user?.uid || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      statut: "actif",
      boost: false,
      vueCount: 0
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error("Erreur ajout produit:", error);
    return { success: false, error: error.message };
  }
}

// Obtenir tous les produits avec filtres
async function getProduits(filtres = {}) {
  try {
    let q = collection(db, "produits");
    let contraintes = [where("statut", "==", "actif")];
    
    if (filtres.categorie && filtres.categorie !== 'tous') {
      contraintes.push(where("categorie", "==", filtres.categorie));
    }
    if (filtres.ville && filtres.ville !== 'toutes') {
      contraintes.push(where("ville", "==", filtres.ville));
    }
    if (filtres.boost) {
      contraintes.push(where("boost", "==", true));
    }
    if (filtres.vendeurId) {
      contraintes.push(where("vendeurId", "==", filtres.vendeurId));
    }
    
    contraintes.push(orderBy("createdAt", "desc"));
    
    const querySnapshot = await getDocs(query(q, ...contraintes));
    const produits = [];
    querySnapshot.forEach((doc) => {
      produits.push({ id: doc.id, ...doc.data() });
    });
    return produits;
  } catch (error) {
    console.error("Erreur récupération produits:", error);
    return [];
  }
}

// Rechercher produits
async function rechercherProduits(terme) {
  try {
    // Note: Firestore ne support pas la recherche texte plein directement
    // Pour une recherche complète, utilisez Algolia ou Elasticsearch
    const q = query(
      collection(db, "produits"),
      where("statut", "==", "actif"),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    const produits = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      // Filtrage local pour la recherche
      if (terme && (
        data.titre?.toLowerCase().includes(terme.toLowerCase()) ||
        data.description?.toLowerCase().includes(terme.toLowerCase()) ||
        data.categorie?.toLowerCase().includes(terme.toLowerCase())
      )) {
        produits.push({ id: doc.id, ...data });
      }
    });
    return produits;
  } catch (error) {
    console.error("Erreur recherche:", error);
    return [];
  }
}

// Mettre à jour un produit
async function mettreAJourProduit(produitId, donnees) {
  try {
    const produitRef = doc(db, "produits", produitId);
    await updateDoc(produitRef, {
      ...donnees,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error("Erreur mise à jour produit:", error);
    return { success: false, error: error.message };
  }
}

// Supprimer un produit
async function supprimerProduit(produitId) {
  try {
    await deleteDoc(doc(db, "produits", produitId));
    return { success: true };
  } catch (error) {
    console.error("Erreur suppression produit:", error);
    return { success: false, error: error.message };
  }
}

// Marquer comme vendu
async function marquerProduitVendu(produitId) {
  return await mettreAJourProduit(produitId, { statut: "vendu" });
}

// ============ BOOSTS ============

// Activer un boost
async function activerBoost(produitId, duree, montant) {
  try {
    const finBoost = new Date();
    finBoost.setDate(finBoost.getDate() + duree);
    
    // Mettre à jour le produit
    const produitRef = doc(db, "produits", produitId);
    await updateDoc(produitRef, {
      boost: true,
      dateBoost: serverTimestamp(),
      finBoost: finBoost,
      prixBoost: montant
    });
    
    // Ajouter une transaction
    const user = auth.currentUser;
    await addDoc(collection(db, "transactions"), {
      utilisateurId: user?.uid,
      produitId: produitId,
      montant: montant,
      methode: "wave",
      type: "boost",
      duree: duree,
      statut: "en_attente",
      createdAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    console.error("Erreur activation boost:", error);
    return { success: false, error: error.message };
  }
}

// Désactiver un boost
async function desactiverBoost(produitId) {
  try {
    const produitRef = doc(db, "produits", produitId);
    await updateDoc(produitRef, {
      boost: false,
      dateBoost: null,
      finBoost: null,
      prixBoost: null
    });
    return { success: true };
  } catch (error) {
    console.error("Erreur désactivation boost:", error);
    return { success: false, error: error.message };
  }
}

// ============ TRANSACTIONS ============

// Ajouter une transaction
async function ajouterTransaction(transaction) {
  try {
    const docRef = await addDoc(collection(db, "transactions"), {
      ...transaction,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error("Erreur ajout transaction:", error);
    return { success: false, error: error.message };
  }
}

// Mettre à jour le statut d'une transaction
async function mettreAJourTransaction(transactionId, statut) {
  try {
    const transactionRef = doc(db, "transactions", transactionId);
    await updateDoc(transactionRef, {
      statut: statut,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error("Erreur mise à jour transaction:", error);
    return { success: false, error: error.message };
  }
}

// Obtenir les transactions d'un utilisateur
async function getTransactionsUtilisateur(utilisateurId) {
  try {
    const q = query(
      collection(db, "transactions"),
      where("utilisateurId", "==", utilisateurId),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    const transactions = [];
    snapshot.forEach((doc) => {
      transactions.push({ id: doc.id, ...doc.data() });
    });
    return transactions;
  } catch (error) {
    console.error("Erreur récupération transactions:", error);
    return [];
  }
}

// ============ ADMIN - STATISTIQUES ============

// Obtenir les statistiques admin
async function getStatsAdmin() {
  try {
    // Produits boostés
    const boostsQuery = query(
      collection(db, "produits"), 
      where("boost", "==", true)
    );
    const boostsSnap = await getDocs(boostsQuery);
    const boostsActifs = boostsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Transactions
    const transactionsQuery = query(
      collection(db, "transactions"), 
      orderBy("createdAt", "desc")
    );
    const transactionsSnap = await getDocs(transactionsQuery);
    const transactions = transactionsSnap.docs.map(doc => doc.data());
    
    // Revenus totaux
    const revenus = transactions
      .filter(t => t.statut === 'réussi')
      .reduce((sum, t) => sum + (t.montant || 0), 0);
    
    // Utilisateurs
    const usersSnap = await getDocs(collection(db, "users"));
    const totalUsers = usersSnap.size;
    
    // Produits
    const produitsSnap = await getDocs(collection(db, "produits"));
    const totalProduits = produitsSnap.size;
    
    return {
      boostsActifs,
      transactions,
      revenus,
      totalUsers,
      totalProduits
    };
  } catch (error) {
    console.error("Erreur stats admin:", error);
    return null;
  }
}

// Obtenir tous les utilisateurs
async function getTousLesUtilisateurs() {
  try {
    const snapshot = await getDocs(query(collection(db, "users"), orderBy("dateInscription", "desc")));
    const utilisateurs = [];
    snapshot.forEach((doc) => {
      utilisateurs.push({ id: doc.id, ...doc.data() });
    });
    return utilisateurs;
  } catch (error) {
    console.error("Erreur récupération utilisateurs:", error);
    return [];
  }
}

// ============ ÉCOUTE EN TEMPS RÉEL ============

// Écouter les produits en temps réel
function ecouterProduits(callback) {
  return onSnapshot(
    query(collection(db, "produits"), where("statut", "==", "actif"), orderBy("createdAt", "desc")),
    (snapshot) => {
      const produits = [];
      snapshot.forEach((doc) => {
        produits.push({ id: doc.id, ...doc.data() });
      });
      callback(produits);
    }
  );
}

// ============ EXPORTS ============

export {
  // Firebase
  app,
  db,
  auth,
  
  // Auth
  inscriptionUtilisateur,
  connexionUtilisateur,
  deconnexionUtilisateur,
  ecouterAuth,
  getDonneesUtilisateur,
  reinitialiserMotDePasse,
  
  // Produits
  ajouterProduit,
  getProduits,
  rechercherProduits,
  mettreAJourProduit,
  supprimerProduit,
  marquerProduitVendu,
  
  // Boosts
  activerBoost,
  desactiverBoost,
  
  // Transactions
  ajouterTransaction,
  mettreAJourTransaction,
  getTransactionsUtilisateur,
  
  // Admin
  getStatsAdmin,
  getTousLesUtilisateurs,
  
  // Temps réel
  ecouterProduits,
  
  // Firestore
  collection,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp
};
