// ============================================
// SUNUMARKET — script.js
// Toutes les fonctionnalités de la marketplace
// ============================================

// ---------- DONNÉES ----------
let produits = [];
let boutiques = [];
let panier = [];
let produitsAffiches = 12;
const produitsParChargement = 8;
let villeActive = 'Dakar';
let categorieActive = 'tous';
let utilisateurConnecte = null;
let filtrePrixMin = 0;
let filtrePrixMax = 10000000;

// ---------- INITIALISATION ----------
document.addEventListener('DOMContentLoaded', function() {
    // Données de démonstration
    initialiserDonnees();
    
    // Afficher les produits et boutiques
    afficherProduits();
    afficherBoutiques();
    
    // Charger le panier depuis localStorage
    chargerPanier();
    
    // Animation des compteurs
    animerCompteurs();
    
    // Gestionnaire de scroll pour navbar et bouton retour
    window.addEventListener('scroll', gererScroll);
    
    // Fermer les modals avec Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') fermerTousModals();
    });
    
    // Fermer les suggestions quand on clique ailleurs
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.nav-search')) {
            fermerSuggestions();
        }
    });
    
    // Cacher le loader après chargement
    setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) loader.classList.add('hidden');
    }, 1500);
});

// ---------- FONCTIONS UTILITAIRES ----------
function formaterPrix(prix) {
    return new Intl.NumberFormat('fr-SN', { 
        style: 'currency', 
        currency: 'XOF',
        maximumFractionDigits: 0 
    }).format(prix);
}

function formaterPrixJS(prix) {
    return formaterPrix(prix);
}

// ---------- GESTION DU SCROLL ----------
function gererScroll() {
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');
    
    if (navbar) {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }
    
    if (backToTop) {
        if (window.scrollY > 400) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }
}

// ---------- MENU MOBILE ----------
function toggleMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const hamburger = document.getElementById('hamburger');
    
    if (mobileMenu) {
        mobileMenu.classList.toggle('open');
    }
    
    if (hamburger) {
        hamburger.classList.toggle('active');
    }
    
    // Empêcher le scroll du body quand le menu est ouvert
    document.body.style.overflow = mobileMenu?.classList.contains('open') ? 'hidden' : '';
}

// ---------- ANIMATION DES COMPTEURS ----------
function animerCompteurs() {
    const compteurs = document.querySelectorAll('.stat-num');
    if (!compteurs.length) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const compteur = entry.target;
                const cible = parseInt(compteur.getAttribute('data-target')) || 0;
                const duree = 2000;
                let debut = null;
                
                const animer = (timestamp) => {
                    if (!debut) debut = timestamp;
                    const progres = Math.min((timestamp - debut) / duree, 1);
                    const actuel = Math.floor(progres * cible);
                    compteur.textContent = actuel.toLocaleString('fr');
                    
                    if (progres < 1) {
                        requestAnimationFrame(animer);
                    }
                };
                
                requestAnimationFrame(animer);
                observer.unobserve(compteur);
            }
        });
    }, { threshold: 0.5 });
    
    compteurs.forEach(c => observer.observe(c));
}

// ---------- DONNÉES DE TEST ----------
function initialiserDonnees() {
    produits = [
        { id: 1, titre: 'iPhone 14 Pro 256Go', prix: 450000, categorie: 'electronique', ville: 'Dakar', etat: 'Très bon état', vendeur: 'Mamadou Diallo', verifie: true, image: '📱', temps: '2h', description: 'iPhone 14 Pro 256Go, couleur or. Acheté en France, sous garantie jusqu\'à décembre 2024. État impeccable, jamais réparé.', vendeurAvatar: 'M', whatsapp: '+221771234567', boost: false },
        { id: 2, titre: 'Boubou brodé homme', prix: 35000, categorie: 'vetements', ville: 'Thiès', etat: 'Neuf', vendeur: 'Aminata Sarr', verifie: true, image: '👔', temps: '5h', description: 'Boubou traditionnel sénégalais, broderie fine, tissu bazin riche. Couleur bleu nuit, taille L.', vendeurAvatar: 'A', whatsapp: '+221772345678', boost: true },
        { id: 3, titre: 'Toyota Corolla 2019', prix: 6500000, categorie: 'vehicules', ville: 'Dakar', etat: 'Bon état', vendeur: 'Ousmane Ndiaye', verifie: true, image: '🚗', temps: '1j', description: 'Toyota Corolla 2019, 4 portes, climatisation, GPS. 45 000 km, entretien régulier.', vendeurAvatar: 'O', whatsapp: '+221773456789', boost: true },
        { id: 4, titre: 'Canapé 3 places', prix: 185000, categorie: 'maison', ville: 'Saint-Louis', etat: 'Bon état', vendeur: 'Fatou Sow', verifie: false, image: '🛋️', temps: '3j', description: 'Canapé 3 places, tissu gris, très confortable. Comme neuf, utilisé 6 mois.', vendeurAvatar: 'F', whatsapp: '+221774567890', boost: false },
        { id: 5, titre: 'Poulet braisé (plat)', prix: 3500, categorie: 'alimentation', ville: 'Dakar', etat: 'Neuf', vendeur: 'Resto Dakar', verifie: true, image: '🍗', temps: '30min', description: 'Poulet braisé avec frites, sauce sénégalaisse. Livraison gratuite à Dakar.', vendeurAvatar: 'R', whatsapp: '+221775678901', boost: false },
        { id: 6, titre: 'iPhone 13 128Go', prix: 380000, categorie: 'electronique', ville: 'Mbour', etat: 'Très bon état', vendeur: 'Ibrahima Fall', verifie: true, image: '📱', temps: '1j', description: 'iPhone 13 128Go, rose. Chargeur original inclus. Batterie 92%.', vendeurAvatar: 'I', whatsapp: '+221776789012', boost: false },
        { id: 7, titre: 'Robe de cérémonie', prix: 45000, categorie: 'vetements', ville: 'Kaolack', etat: 'Neuf', vendeur: 'Mariama Diop', verifie: false, image: '👗', temps: '2j', description: 'Robe de cérémonie, tissu wax, taille M. Jamais portée.', vendeurAvatar: 'M', whatsapp: '+221777890123', boost: false },
        { id: 8, titre: 'Moto Jakarta', prix: 850000, categorie: 'vehicules', ville: 'Thiès', etat: 'Bon état', vendeur: 'Modou Niang', verifie: true, image: '🏍️', temps: '3j', description: 'Moto Jakarta, 125cm3, année 2022, 5000 km. Très bon état.', vendeurAvatar: 'M', whatsapp: '+221778901234', boost: false },
        { id: 9, titre: 'Table basse', prix: 55000, categorie: 'maison', ville: 'Dakar', etat: 'Très bon état', vendeur: 'Aïcha Ba', verifie: false, image: '🪑', temps: '1j', description: 'Table basse en bois massif, 120x60cm. Très bon état.', vendeurAvatar: 'A', whatsapp: '+221779012345', boost: false },
        { id: 10, titre: 'Thieboudienne (plat)', prix: 2500, categorie: 'alimentation', ville: 'Saint-Louis', etat: 'Neuf', vendeur: 'Maman Ndiaye', verifie: true, image: '🍛', temps: '1h', description: 'Thieboudienne traditionnel, poisson frais, livraison possible.', vendeurAvatar: 'M', whatsapp: '+221770123456', boost: false },
        { id: 11, titre: 'Cours de français', prix: 15000, categorie: 'services', ville: 'Dakar', etat: 'Service', vendeur: 'Professeur Gueye', verifie: true, image: '📚', temps: '1j', description: 'Cours particuliers de français, tous niveaux. À domicile ou en ligne.', vendeurAvatar: 'P', whatsapp: '+221771234567', boost: false },
        { id: 12, titre: 'Maison à louer', prix: 150000, categorie: 'immobilier', ville: 'Ziguinchor', etat: 'Neuf', vendeur: 'Agence SenImmo', verifie: true, image: '🏠', temps: '5j', description: 'Maison 3 pièces, cuisine équipée, jardin. Loyer mensuel 150 000 F.', vendeurAvatar: 'A', whatsapp: '+221772345678', boost: true },
        { id: 13, titre: 'MacBook Air M1', prix: 550000, categorie: 'electronique', ville: 'Dakar', etat: 'Très bon état', vendeur: 'Cheikh Diouf', verifie: true, image: '💻', temps: '4h', description: 'MacBook Air M1, 256Go, gris sidéral. Chargeur inclus, batterie 95%.', vendeurAvatar: 'C', whatsapp: '+221773456789', boost: true },
        { id: 14, titre: 'Samsung TV 55"', prix: 320000, categorie: 'electronique', ville: 'Touba', etat: 'Bon état', vendeur: 'Abdou Niang', verifie: false, image: '📺', temps: '2j', description: 'TV Samsung 55 pouces, 4K, Smart TV. Télécommande incluse.', vendeurAvatar: 'A', whatsapp: '+221774567890', boost: false },
        { id: 15, titre: 'Costume homme', prix: 75000, categorie: 'vetements', ville: 'Dakar', etat: 'Neuf', vendeur: 'Boutique Elegance', verifie: true, image: '👔', temps: '1j', description: 'Costume homme, bleu marine, 100% laine. Taille 48.', vendeurAvatar: 'B', whatsapp: '+221775678901', boost: false },
        { id: 16, titre: 'Peugeot 208', prix: 4500000, categorie: 'vehicules', ville: 'Thiès', etat: 'Très bon état', vendeur: 'Aliou Cissé', verifie: true, image: '🚗', temps: '3j', description: 'Peugeot 208 2020, 30 000 km, clim, GPS. Très bon état.', vendeurAvatar: 'A', whatsapp: '+221776789012', boost: false }
    ];
    
    boutiques = [
        { id: 1, nom: 'Electro Dakar', categorie: 'electronique', ville: 'Dakar', produits: 45, note: 4.8, verifie: true, avatar: '📱', fond: '#16a34a', premium: true },
        { id: 2, nom: 'Mode Sénégalaise', categorie: 'vetements', ville: 'Thiès', produits: 28, note: 4.5, verifie: true, avatar: '👗', fond: '#f59e0b', premium: true },
        { id: 3, nom: 'Auto Senegal', categorie: 'vehicules', ville: 'Dakar', produits: 34, note: 4.9, verifie: true, avatar: '🚗', fond: '#ef4444', premium: true },
        { id: 4, nom: 'Maison Deco', categorie: 'maison', ville: 'Saint-Louis', produits: 22, note: 4.3, verifie: false, avatar: '🏡', fond: '#8b5cf6', premium: false },
        { id: 5, nom: 'Saveurs du Sénégal', categorie: 'alimentation', ville: 'Dakar', produits: 56, note: 4.7, verifie: true, avatar: '🍛', fond: '#22c55e', premium: true },
        { id: 6, nom: 'Services Pro', categorie: 'services', ville: 'Touba', produits: 19, note: 4.2, verifie: true, avatar: '🛠️', fond: '#06b6d4', premium: false }
    ];
}

// ---------- AFFICHAGE PRODUITS ----------
function afficherProduits() {
    const grid = document.getElementById('produitsGrid');
    if (!grid) return;
    
    // Filtrer par catégorie et ville
    let produitsFiltres = filtrerProduits();
    
    // Trier
    produitsFiltres = trierProduitsArray(produitsFiltres, document.getElementById('trierPar')?.value || 'recent');
    
    // Limiter l'affichage
    const produitsAAfficher = produitsFiltres.slice(0, produitsAffiches);
    
    grid.innerHTML = '';
    produitsAAfficher.forEach(produit => {
        grid.appendChild(creerCarteProduit(produit));
    });
    
    // Cacher le bouton "Voir plus" si nécessaire
    const btnLoadMore = document.getElementById('btnLoadMore');
    if (btnLoadMore) {
        btnLoadMore.style.display = produitsFiltres.length > produitsAffiches ? 'inline-flex' : 'none';
    }
}

function creerCarteProduit(produit) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.onclick = () => voirDetailProduit(produit.id);
    
    card.innerHTML = `
        <div class="product-card-img" style="background: linear-gradient(145deg, #16a34a22, #16a34a44);">
            ${produit.image || '📦'}
            ${produit.boost ? '<span class="product-badge boost">🔥 BOOST</span>' : ''}
            <span class="product-badge new">${produit.temps || 'Nouveau'}</span>
            <div class="product-card-fav" onclick="event.stopPropagation();ajouterAuxFavoris(${produit.id})">❤️</div>
        </div>
        <div class="product-card-body">
            <h3 class="product-card-title">${produit.titre}</h3>
            <div class="product-card-meta">
                <span>📍 ${produit.ville}</span>
                <span>•</span>
                <span>${produit.etat || 'Bon état'}</span>
            </div>
            <div class="product-card-price">${formaterPrix(produit.prix)}</div>
            <div class="product-card-seller">
                <div class="seller-avatar" style="background: ${produit.vendeurAvatar ? '#16a34a' : '#f59e0b'}">${produit.vendeurAvatar || produit.vendeur[0]}</div>
                <span class="seller-name">${produit.vendeur} ${produit.verifie ? '<span class="seller-verified">✅</span>' : ''}</span>
            </div>
            <div class="product-card-actions">
                <button class="btn-card-contact" onclick="event.stopPropagation();contacterVendeur('${produit.whatsapp}')">💬 WhatsApp</button>
                <button class="btn-card-panier" onclick="event.stopPropagation();ajouterAuPanier(${produit.id})">🛒</button>
            </div>
        </div>
    `;
    return card;
}

function filtrerProduits() {
    return produits.filter(p => {
        // Filtre catégorie
        if (categorieActive !== 'tous' && p.categorie !== categorieActive) return false;
        
        // Filtre ville
        if (villeActive !== 'Tout le Sénégal' && p.ville !== villeActive) return false;
        
        // Filtre prix
        if (p.prix < filtrePrixMin || p.prix > filtrePrixMax) return false;
        
        return true;
    });
}

function trierProduitsArray(produitsArray, tri) {
    switch(tri) {
        case 'prix_asc': return [...produitsArray].sort((a,b) => a.prix - b.prix);
        case 'prix_desc': return [...produitsArray].sort((a,b) => b.prix - a.prix);
        case 'populaire': return [...produitsArray].sort((a,b) => (b.boost ? 1 : 0) - (a.boost ? 1 : 0));
        default: return [...produitsArray]; // 'recent' ou défaut
    }
}

function trierProduits() {
    afficherProduits();
}

function filtrerCategorie(categorie, btn) {
    categorieActive = categorie;
    
    // Mise à jour des boutons actifs
    document.querySelectorAll('.cat-pill').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    
    afficherProduits();
}

function chargerPlus() {
    produitsAffiches += produitsParChargement;
    afficherProduits();
}

// ---------- BOUTIQUES ----------
function afficherBoutiques() {
    const grid = document.getElementById('boutiquesGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    boutiques.forEach(boutique => {
        grid.appendChild(creerCarteBoutique(boutique));
    });
}

function creerCarteBoutique(boutique) {
    const card = document.createElement('div');
    card.className = 'boutique-card';
    card.onclick = () => voirBoutique(boutique.id);
    
    card.innerHTML = `
        <div class="boutique-header">
            <div class="boutique-avatar" style="background: ${boutique.fond}30; color: ${boutique.fond}">${boutique.avatar}</div>
            <div>
                <h4 class="boutique-name">${boutique.nom}</h4>
                <div class="boutique-badge">⭐ ${boutique.note}</div>
            </div>
        </div>
        <div class="boutique-stats">
            <div class="b-stat"><strong>${boutique.produits}</strong><span>produits</span></div>
            <div class="b-stat"><strong>${boutique.ville}</strong><span>localisation</span></div>
            <div class="b-stat"><strong>${boutique.premium ? 'PREMIUM' : 'Standard'}</strong><span>type</span></div>
        </div>
    `;
    return card;
}

// ---------- RECHERCHE ----------
function rechercherProduits() {
    const terme = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const grid = document.getElementById('produitsGrid');
    if (!grid) return;
    
    const produitsFiltres = produits.filter(p => 
        p.titre.toLowerCase().includes(terme) || 
        p.description?.toLowerCase().includes(terme) ||
        p.vendeur.toLowerCase().includes(terme)
    );
    
    produitsAffiches = produitsParChargement;
    afficherProduits();
    
    fermerSuggestions();
}

function rechercherDepuisHero() {
    const terme = document.getElementById('heroSearchInput')?.value;
    const select = document.getElementById('heroVilleSelect');
    if (select) changerVille(select.value);
    
    document.getElementById('searchInput').value = terme || '';
    rechercherProduits();
    
    // Scroll vers les produits
    document.getElementById('sectionProduits')?.scrollIntoView({ behavior: 'smooth' });
}

function afficherSuggestions(terme) {
    const suggestionsDiv = document.getElementById('searchSuggestions');
    if (!suggestionsDiv) return;
    
    if (terme.length < 2) {
        suggestionsDiv.classList.remove('active');
        return;
    }
    
    const suggestions = produits
        .filter(p => p.titre.toLowerCase().includes(terme.toLowerCase()))
        .slice(0, 5);
    
    if (suggestions.length === 0) {
        suggestionsDiv.classList.remove('active');
        return;
    }
    
    suggestionsDiv.innerHTML = suggestions.map(p => 
        `<div class="search-suggestion-item" onclick="selectionnerSuggestion('${p.titre}')">🔍 ${p.titre}</div>`
    ).join('');
    
    suggestionsDiv.classList.add('active');
}

function selectionnerSuggestion(terme) {
    document.getElementById('searchInput').value = terme;
    rechercherProduits();
    fermerSuggestions();
}

function fermerSuggestions() {
    document.getElementById('searchSuggestions')?.classList.remove('active');
}

// ---------- PANIER ----------
function ajouterAuPanier(id) {
    const produit = produits.find(p => p.id === id);
    if (!produit) return;
    
    panier.push(produit);
    sauvegarderPanier();
    mettreAJourPanierBadge();
    afficherNotification(`${produit.titre} ajouté au panier`, 'success');
}

function supprimerDuPanier(id) {
    panier = panier.filter(p => p.id !== id);
    sauvegarderPanier();
    mettreAJourPanierBadge();
    afficherContenuPanier();
}

function sauvegarderPanier() {
    localStorage.setItem('sunumarket_panier', JSON.stringify(panier));
}

function chargerPanier() {
    const saved = localStorage.getItem('sunumarket_panier');
    if (saved) {
        try {
            panier = JSON.parse(saved);
        } catch {
            panier = [];
        }
    }
    mettreAJourPanierBadge();
}

function mettreAJourPanierBadge() {
    const badge = document.getElementById('panierCount');
    if (badge) badge.textContent = panier.length;
}

function afficherContenuPanier() {
    const contenu = document.getElementById('panierContenu');
    const totalDiv = document.querySelector('.panier-total');
    if (!contenu) return;
    
    if (panier.length === 0) {
        contenu.innerHTML = '<div class="panier-vide">🛒 Votre panier est vide</div>';
        if (totalDiv) totalDiv.style.display = 'none';
        return;
    }
    
    let html = '';
    let total = 0;
    
    panier.forEach(produit => {
        total += produit.prix;
        html += `
            <div class="panier-item">
                <div class="panier-item-img">${produit.image || '📦'}</div>
                <div class="panier-item-info">
                    <strong>${produit.titre}</strong>
                    <span>${formaterPrix(produit.prix)}</span>
                </div>
                <button class="btn-remove-panier" onclick="supprimerDuPanier(${produit.id})">✕</button>
            </div>
        `;
    });
    
    contenu.innerHTML = html;
    
    if (totalDiv) {
        totalDiv.style.display = 'block';
        document.getElementById('totalPrix').textContent = formaterPrix(total);
    }
}

function passerCommande() {
    if (panier.length === 0) {
        afficherNotification('Votre panier est vide', 'error');
        return;
    }
    
    fermerModal('modalPanier');
    ouvrirModal('modalPaiement');
}

// ---------- MODALS ----------
function ouvrirModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    
    // Contenu spécifique
    if (id === 'modalPanier') afficherContenuPanier();
}

function fermerModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    
    modal.classList.remove('open');
    document.body.style.overflow = '';
}

function fermerTousModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => {
        m.classList.remove('open');
    });
    document.body.style.overflow = '';
}

// ---------- AUTH ----------
function switchAuthTab(tab, btn) {
    document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    document.getElementById('formConnexion').style.display = tab === 'connexion' ? 'block' : 'none';
    document.getElementById('formInscription').style.display = tab === 'inscription' ? 'block' : 'none';
}

function simulerConnexion() {
    afficherNotification('Connexion réussie !', 'success');
    setTimeout(() => fermerModal('modalAuth'), 1500);
}

function simulerInscription() {
    afficherNotification('Compte créé avec succès !', 'success');
    setTimeout(() => fermerModal('modalAuth'), 1500);
}

function connexionWave() {
    afficherNotification('Redirection vers Wave...', 'info');
}

// ---------- VILLE ----------
function changerVille(ville) {
    if (ville) villeActive = ville;
    document.getElementById('villeSelectionnee').textContent = villeActive;
    afficherProduits();
    fermerModal('modalVille');
}

function choisirVille(ville) {
    changerVille(ville);
}

// ---------- PRODUIT DETAIL ----------
function voirDetailProduit(id) {
    const produit = produits.find(p => p.id === id);
    if (!produit) return;
    
    const contenu = document.getElementById('modalProduitContenu');
    if (!contenu) return;
    
    contenu.innerHTML = `
        <div class="produit-detail-img">${produit.image || '📦'}</div>
        <h3 class="produit-detail-title">${produit.titre}</h3>
        <div class="produit-detail-price">${formaterPrix(produit.prix)}</div>
        <div class="produit-detail-meta">
            <span class="detail-meta-item">📍 ${produit.ville}</span>
            <span class="detail-meta-item">⏱️ ${produit.temps || 'Aujourd\'hui'}</span>
            <span class="detail-meta-item">${produit.etat || 'Bon état'}</span>
            ${produit.verifie ? '<span class="detail-meta-item">✅ Vendeur vérifié</span>' : ''}
        </div>
        <div class="produit-detail-desc">${produit.description || 'Aucune description disponible.'}</div>
        <div class="produit-detail-actions">
            <button class="btn-whatsapp" onclick="contacterVendeur('${produit.whatsapp}')">💬 WhatsApp</button>
            <button class="btn-auth" style="flex:1; margin-bottom:0" onclick="ajouterAuPanier(${produit.id});fermerModal('modalProduit')">Ajouter au panier</button>
        </div>
    `;
    
    ouvrirModal('modalProduit');
}

function contacterVendeur(whatsapp) {
    if (whatsapp) {
        window.open(`https://wa.me/${whatsapp.replace(/\D/g,'')}`, '_blank');
    } else {
        afficherNotification('Numéro WhatsApp non disponible', 'error');
    }
}

// ---------- FILTRES ----------
function ouvrirFiltres() {
    // Reset sliders
    document.getElementById('prixMin').value = filtrePrixMin;
    document.getElementById('prixMax').value = filtrePrixMax;
    document.getElementById('prixMinVal').textContent = formaterPrixJS(filtrePrixMin);
    document.getElementById('prixMaxVal').textContent = formaterPrixJS(filtrePrixMax);
    ouvrirModal('modalFiltres');
}

function appliquerFiltres() {
    filtrePrixMin = parseInt(document.getElementById('prixMin').value) || 0;
    filtrePrixMax = parseInt(document.getElementById('prixMax').value) || 10000000;
    
    produitsAffiches = produitsParChargement;
    afficherProduits();
    fermerModal('modalFiltres');
}

// ---------- PUBLIER ANNONCE ----------
function publierAnnonce() {
    const titre = document.getElementById('titreProduit')?.value;
    if (!titre) {
        afficherNotification('Veuillez saisir un titre', 'error');
        return;
    }
    
    afficherNotification('Annonce publiée avec succès !', 'success');
    setTimeout(() => fermerModal('modalVendre'), 1500);
}

// ---------- PAIEMENT ----------
function payerAvec(methode) {
    afficherNotification(`Paiement via ${methode} initié`, 'success');
    setTimeout(() => fermerModal('modalPaiement'), 1500);
}

// ---------- NOTIFICATIONS ----------
function afficherNotification(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ---------- UTILITAIRES ----------
// Fonctions déjà définies ci-dessus

// ========== ADMIN DASHBOARD ==========
// Données administrateur
let adminData = {
    revenus: 245000,
    paiements: [
        { id: 1, user: 'Mamadou Diallo', montant: 5000, type: 'Boost 7 jours', date: '2026-03-12', methode: 'Wave', statut: 'payé' },
        { id: 2, user: 'Boutique Elegance', montant: 25000, type: 'Abonnement Premium', date: '2026-03-11', methode: 'Orange Money', statut: 'payé' },
        { id: 3, user: 'Ousmane Ndiaye', montant: 15000, type: 'Boost 30 jours', date: '2026-03-10', methode: 'Carte', statut: 'payé' },
        { id: 4, user: 'Aminata Sarr', montant: 5000, type: 'Boost 7 jours', date: '2026-03-09', methode: 'Wave', statut: 'payé' },
    ],
    boostsActifs: [],
    utilisateurs: []
};

// Initialiser les boosts à partir des produits
function initialiserBoosts() {
    adminData.boostsActifs = produits.filter(p => p.boost).map(p => ({
        id: p.id,
        titre: p.titre,
        vendeur: p.vendeur,
        ville: p.ville,
        prixBoost: p.prixBoost || 5000,
        dateBoost: p.dateBoost || '2026-03-12',
        finBoost: p.finBoost || '2026-03-19'
    }));
}

// Ouvrir le dashboard admin (protégé par mot de passe simple)
function ouvrirAdmin() {
    const mdp = prompt('🔐 Entrez le mot de passe admin :');
    if (mdp === 'sunuadmin2026') {
        initialiserBoosts();
        chargerDonneesAdmin();
        ouvrirModal('modalAdmin');
    } else {
        afficherNotification('Accès refusé', 'error');
    }
}

// Charger les données du dashboard
function chargerDonneesAdmin() {
    // Mettre à jour les compteurs
    const revenusEl = document.getElementById('adminRevenus');
    const boostsEl = document.getElementById('adminBoosts');
    const premiumEl = document.getElementById('adminPremium');
    const usersEl = document.getElementById('adminUsers');
    
    if (revenusEl) {
        const revenusBoosts = produits.filter(p => p.boost).reduce((sum, p) => sum + (p.prixBoost || 5000), 0);
        const revenusPremium = boutiques.filter(b => b.premium).length * 25000;
        adminData.revenus = revenusBoosts + revenusPremium;
        revenusEl.textContent = formaterPrix(adminData.revenus);
    }
    if (boostsEl) boostsEl.textContent = produits.filter(p => p.boost).length;
    if (premiumEl) premiumEl.textContent = boutiques.filter(b => b.premium).length;
    if (usersEl) usersEl.textContent = '24';
    
    // Afficher les boosts
    const boostsList = document.getElementById('adminBoostsList');
    if (boostsList) {
        const boosts = produits.filter(p => p.boost);
        if (boosts.length === 0) {
            boostsList.innerHTML = '<div class="admin-empty">Aucune annonce boostée</div>';
        } else {
            boostsList.innerHTML = boosts.map(b => `
                <div class="admin-list-item">
                    <div class="admin-list-item-left">
                        <div class="admin-list-item-icon">${b.image || '📦'}</div>
                        <div>
                            <div class="admin-list-item-title">${b.titre}</div>
                            <div class="admin-list-item-meta">
                                <span>👤 ${b.vendeur}</span>
                                <span>📍 ${b.ville}</span>
                                <span>🚀 Boost: ${b.prixBoost ? formaterPrix(b.prixBoost) : '5 000 F'}</span>
                            </div>
                        </div>
                    </div>
                    <div class="admin-list-item-right">
                        <span class="admin-badge admin-badge-success">✅ Actif</span>
                        <button class="admin-btn-terminer" onclick="terminerBoost(${b.id})" title="Terminer le boost">❌</button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    // Afficher les paiements
    const paiementsList = document.getElementById('adminPaiementsList');
    if (paiementsList) {
        paiementsList.innerHTML = adminData.paiements.map(p => `
            <div class="admin-list-item">
                <div>
                    <div class="admin-list-item-title">${p.user}</div>
                    <div class="admin-list-item-meta">
                        <span>💰 ${formaterPrix(p.montant)}</span>
                        <span>📌 ${p.type}</span>
                        <span>💳 ${p.methode}</span>
                    </div>
                </div>
                <div class="admin-list-item-right">
                    <span class="admin-badge ${p.statut === 'payé' ? 'admin-badge-success' : 'admin-badge-warning'}">${p.statut}</span>
                    <span class="admin-date">${p.date}</span>
                </div>
            </div>
        `).join('');
    }
    
    // Afficher les utilisateurs
    const usersList = document.getElementById('adminUsersList');
    if (usersList) {
        const users = [
            { nom: 'Mamadou Diallo', tel: '+221 77 123 45 67', role: 'Vendeur', date: '2026-03-01' },
            { nom: 'Aminata Sarr', tel: '+221 78 234 56 78', role: 'Boutique Premium', date: '2026-02-28' },
            { nom: 'Ousmane Ndiaye', tel: '+221 76 345 67 89', role: 'Acheteur', date: '2026-03-05' },
            { nom: 'Fatou Sow', tel: '+221 77 456 78 90', role: 'Vendeur', date: '2026-03-02' },
        ];
        
        usersList.innerHTML = users.map(u => `
            <div class="admin-list-item">
                <div class="admin-list-item-left">
                    <div class="admin-list-item-icon" style="width:40px;height:40px;background:${u.role.includes('Premium') ? '#f59e0b' : '#16a34a'};border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:1.2rem;">${u.nom[0]}</div>
                    <div>
                        <div class="admin-list-item-title">${u.nom}</div>
                        <div class="admin-list-item-meta">${u.tel}</div>
                    </div>
                </div>
                <div class="admin-list-item-right">
                    <span class="admin-badge ${u.role.includes('Premium') ? 'admin-badge-premium' : 'admin-badge-success'}">${u.role}</span>
                    <span class="admin-date">📅 ${u.date}</span>
                </div>
            </div>
        `).join('');
    }
}

// Switch entre les tabs admin
function switchAdminTab(tab, btn) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    
    const boostsTab = document.getElementById('adminBoostsTab');
    const paiementsTab = document.getElementById('adminPaiementsTab');
    const usersTab = document.getElementById('adminUsersTab');
    
    if (boostsTab) boostsTab.style.display = tab === 'boosts' ? 'block' : 'none';
    if (paiementsTab) paiementsTab.style.display = tab === 'paiements' ? 'block' : 'none';
    if (usersTab) usersTab.style.display = tab === 'utilisateurs' ? 'block' : 'none';
}

// Terminer un boost
function terminerBoost(id) {
    if (confirm('Confirmer la fin de ce boost ?')) {
        const produit = produits.find(p => p.id === id);
        if (produit) {
            produit.boost = false;
            afficherNotification(`Boost de "${produit.titre}" terminé`, 'info');
            chargerDonneesAdmin();
            afficherProduits();
        }
    }
}
document.addEventListener('click', function(e) {
    if (!e.target.closest('.nav-search')) {
        fermerSuggestions();
    }
});

// Fermer les modals en cliquant sur l'overlay
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
        if (e.target === this) fermerModal(this.id);
    });
});

// Raccourci clavier pour ouvrir l'admin (Ctrl+Shift+A)
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        ouvrirAdmin();
    }
});