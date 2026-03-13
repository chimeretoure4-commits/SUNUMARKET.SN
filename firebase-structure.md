# Structure des données Firebase - SUNUMARKET

## Utilisateurs (`users/{uid}`)

```json
{
  "uid": "abc123...",           // ID Firebase Auth (généré automatiquement)
  "nom": "Mamadou Diallo",
  "email": "mamadou@email.com",
  "telephone": "+221771234567",
  "role": "user",               // "user" | "vendeur" | "admin"
  "dateInscription": "timestamp",  // Date de création du compte
  "derniereConnexion": "timestamp",  // Mis à jour à chaque connexion
  "avatar": "https://...",      // URL de l'image dans Storage
  "verifie": false,             // Compte vérifié (WhatsApp/email)
  "solde": 0,                   // Crédits éventuels pour les promotions
  "adresse": "Dakar, Sénégal",
  "notifications": true,        // Préférences de notifications
  "favoriteIds": []             // IDs des produits favoris
}
```

## Produits (`produits/{produitId}`)

```json
{
  "id": "produit_abc123",
  "titre": "iPhone 14 Pro 256Go",
  "description": "Description détaillée du produit...",
  "prix": 450000,
  "categorie": "electronique",
  "etat": "neuf",               // "neuf" | "tres_bon" | "bon" | "acceptable"
  "ville": "Dakar",
  "vendeurId": "uid_vendeur",
  "vendeurNom": "Mamadou Diallo",
  "vendeurVerifie": true,
  "images": [
    "https://storage.../produits/xxx/1.jpg",
    "https://storage.../produits/xxx/2.jpg"
  ],
  "whatsapp": "+221771234567",
  "vues": 150,
  "favoris": 12,
  "boost": false,              // Produit mis en avant
  "boostDateFin": "timestamp", // Date de fin du boost
  "statut": "actif",           // "actif" | "vendu" | "expiré"
  "dateCreation": "timestamp",
  "dateModification": "timestamp"
}
```

## Transactions (`transactions/{transactionId}`)

```json
{
  "id": "trans_abc123",
  "produitId": "produit_xyz",
  "acheteurId": "uid_acheteur",
  "vendeurId": "uid_vendeur",
  "montant": 450000,
  "methodePaiement": "wave",   // "wave" | "orange_money" | "carte" | "especes"
  "statut": "en_attente",      // "en_attente" | "confirmee" | "annulee" | "terminee"
  "dateCreation": "timestamp",
  "dateModification": "timestamp"
}
```

## Boutiques (`boutiques/{boutiqueId}`)

```json
{
  "id": "boutique_abc123",
  "nom": "Mon Shop",
  "description": "Boutique de vêtements...",
  "proprietaireId": "uid_user",
  "logo": "https://storage.../avatars/...",
  "banner": "https://storage.../banners/...",
  "categorie": "vetements",
  "note": 4.5,
  "nbAvis": 25,
  "nbProduits": 50,
  "type": "premium",           // "gratuit" | "boost" | "premium"
  "dateCreation": "timestamp",
  "siege": "Dakar, Sénégal"
}
```

---

## Chemins Storage

- **Images produits:** `gs://sunumarket-senegal.appspot.com/produits/{produitId}/{imageId}`
- **Avatars:** `gs://sunumarket-senegal.appspot.com/avatars/{userId}/{fileName}`
- **Logos boutiques:** `gs://sunumarket-senegal.appspot.com/boutiques/{boutiqueId}/logo`
