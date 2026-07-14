const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

function urlApi(chemin) {
  // Centralise la construction des URL pour garder les endpoints faciles a changer.
  return `${API_BASE_URL}${chemin}`;
}

function lireJetonApi() {
  // Reste compatible avec un ancien token stocke, meme si l'interface ne le demande plus.
  return localStorage.getItem('ecoStockApiToken');
}

function enteteAutorisation(jeton) {
  // Si aucun token n'est present, les requetes partent sans Authorization.
  if (!jeton) return {};
  if (/^(Token|Bearer)\s+/i.test(jeton)) return { Authorization: jeton };
  return { Authorization: `Token ${jeton}` };
}

function extraireResultats(donnees) {
  // DRF peut renvoyer directement une liste ou une pagination avec "results".
  return Array.isArray(donnees) ? donnees : donnees.results ?? [];
}

async function requeteApi(chemin, options = {}) {
  // Wrapper fetch commun: ajoute les headers JSON, les cookies et remonte les erreurs API.
  const jeton = lireJetonApi();
  const reponse = await fetch(urlApi(chemin), {
    credentials: 'include',
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...enteteAutorisation(jeton),
      ...options.headers,
    },
  });

  if (reponse.status === 204) return null;

  const donnees = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      donnees?.detail ??
      Object.values(donnees ?? {}).flat().join(' ') ??
      'Erreur de communication avec l API.';
    throw new Error(message);
  }

  return donnees;
}

function normaliserEntrepot(entrepot) {
  // Convertit la reponse Django vers le format interne utilise par les composants Vue.
  return {
    id: entrepot.id,
    nom: entrepot.nom ?? entrepot.name,
    localisation: entrepot.localisation ?? entrepot.location,
    capacite: Number(entrepot.capacite ?? entrepot.capacity ?? 0),
    capaciteUtilisee: Number(
      entrepot.capacite_utilisee ?? entrepot.current_stock_total ?? entrepot.stock_total ?? 0,
    ),
    nombreProduits: Number(entrepot.nombre_produits ?? entrepot.total_products_count ?? 0),
  };
}

function normaliserProduit(produit) {
  // Le champ warehouse peut etre un id ou un objet complet selon le serializer DRF.
  const entrepot = produit.entrepot ?? produit.warehouse;
  const entrepotId =
    typeof entrepot === 'object' && entrepot !== null
      ? entrepot.id
      : produit.entrepot_id ?? produit.warehouse_id ?? entrepot;

  return {
    id: produit.id,
    nom: produit.nom ?? produit.name,
    quantite: Number(produit.quantite ?? produit.quantity ?? 0),
    dateExpiration: produit.date_expiration ?? produit.expiration_date ?? produit.dateExpiration,
    etat: normaliserEtatProduit(produit.etat ?? produit.state),
    entrepotId: Number(entrepotId),
  };
}

function normaliserEtatProduit(etat) {
  // Traduit les etats API vers les valeurs attendues par l'interface.
  const etats = {
    réservé: 'reserve',
    périmé: 'perime',
    reserved: 'reserve',
    expired: 'perime',
    available: 'disponible',
  };

  return etats[etat] ?? etat;
}

function etatApi(etat) {
  // Traduit les valeurs du formulaire vers les valeurs stockees par le backend.
  const etats = {
    reserve: 'réservé',
    perime: 'périmé',
  };

  return etats[etat] ?? etat;
}

function normaliserAudit(audit) {
  // L'audit du nouvel API expose surtout warehouse_*, total_* et breakdown.
  const breakdown = audit.breakdown ?? {};

  return {
    entrepotId: audit.entrepot_id ?? audit.warehouse_id,
    nomEntrepot: audit.nom_entrepot ?? audit.warehouse_name,
    totalProduits: audit.total_produits ?? audit.total_products_count ?? 0,
    quantiteTotale: audit.quantite_totale ?? audit.total_quantity ?? 0,
    produitsDisponibles: audit.produits_disponibles ?? breakdown.disponible ?? breakdown.available ?? 0,
    produitsReserves: audit.produits_reserves ?? breakdown.réservé ?? breakdown.reserved ?? 0,
    produitsPerimes:
      audit.produits_perimes ?? audit.expired_products_count ?? breakdown.périmé ?? breakdown.expired ?? 0,
    capaciteUtilisee: audit.capacite_utilisee ?? audit.total_quantity ?? 0,
    capaciteRestante: audit.capacite_restante ?? audit.remaining_capacity ?? 0,
  };
}

function payloadEntrepot(entrepot) {
  // Payload attendu par WarehouseSerializer.
  return {
    name: entrepot.nom,
    location: entrepot.localisation,
    capacity: entrepot.capacite,
  };
}

function payloadProduit(produit) {
  // Payload attendu par ProductSerializer.
  return {
    name: produit.nom,
    quantity: produit.quantite,
    expiration_date: produit.dateExpiration,
    state: etatApi(produit.etat),
    warehouse: produit.entrepotId,
  };
}

export async function connecterApi({ email, motDePasse }) {
  // POST /api/auth/token/ genere un token DRF a partir des identifiants.
  const donnees = await requeteApi('/auth/token/', {
    method: 'POST',
    body: JSON.stringify({
      username: email,
      password: motDePasse,
    }),
  });

  return {
    token: donnees.token,
    nom: donnees.name ?? donnees.username ?? email,
    email: donnees.email ?? email,
  };
}

export async function inscrireApi({ nom, email, telephone, motDePasse }) {
  // POST /api/auth/register/ doit creer l'utilisateur Django et renvoyer un token.
  const donnees = await requeteApi('/auth/register/', {
    method: 'POST',
    body: JSON.stringify({
      name: nom,
      email,
      phone: telephone,
      password: motDePasse,
    }),
  });

  return {
    token: donnees.token,
    nom: donnees.name ?? nom,
    email: donnees.email ?? email,
  };
}

export async function listerEntrepots() {
  // GET /api/warehouses/
  const donnees = await requeteApi('/warehouses/');
  return extraireResultats(donnees).map(normaliserEntrepot);
}

export async function creerEntrepot(entrepot) {
  // POST /api/warehouses/
  const donnees = await requeteApi('/warehouses/', {
    method: 'POST',
    body: JSON.stringify(payloadEntrepot(entrepot)),
  });
  return normaliserEntrepot(donnees);
}

export async function modifierEntrepot(entrepot) {
  // PUT /api/warehouses/{id}/
  const donnees = await requeteApi(`/warehouses/${entrepot.id}/`, {
    method: 'PUT',
    body: JSON.stringify(payloadEntrepot(entrepot)),
  });
  return normaliserEntrepot(donnees);
}

export async function supprimerEntrepotApi(id) {
  // DELETE /api/warehouses/{id}/
  await requeteApi(`/warehouses/${id}/`, { method: 'DELETE' });
}

export async function auditerEntrepotApi(id) {
  // GET /api/warehouses/{id}/audit/
  const donnees = await requeteApi(`/warehouses/${id}/audit/`);
  return normaliserAudit(donnees);
}

export async function listerProduits() {
  // GET /api/products/
  const donnees = await requeteApi('/products/');
  return extraireResultats(donnees).map(normaliserProduit);
}

export async function creerProduit(produit) {
  // POST /api/products/
  const donnees = await requeteApi('/products/', {
    method: 'POST',
    body: JSON.stringify(payloadProduit(produit)),
  });
  return normaliserProduit(donnees);
}

export async function modifierProduit(produit) {
  // PUT /api/products/{id}/
  const donnees = await requeteApi(`/products/${produit.id}/`, {
    method: 'PUT',
    body: JSON.stringify(payloadProduit(produit)),
  });
  return normaliserProduit(donnees);
}

export async function supprimerProduitApi(id) {
  // DELETE /api/products/{id}/
  await requeteApi(`/products/${id}/`, { method: 'DELETE' });
}

export async function transfererProduitApi({ produitId, entrepotId }) {
  // POST /api/products/{id}/move/ avec l'id du warehouse cible.
  const donnees = await requeteApi(`/products/${produitId}/move/`, {
    method: 'POST',
    body: JSON.stringify({ warehouse_id: entrepotId }),
  });
  return normaliserProduit(donnees);
}
