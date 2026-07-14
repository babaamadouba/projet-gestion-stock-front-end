<script setup>
import { computed, onMounted, ref } from 'vue';
import Entete from './components/mise-en-page/Entete.vue';
import BarreLaterale from './components/mise-en-page/BarreLaterale.vue';
import VueAuthentification from './vues/VueAuthentification.vue';
import VueTableauDeBord from './vues/VueTableauDeBord.vue';
import VueProduits from './vues/VueProduits.vue';
import VueEntrepots from './vues/VueEntrepots.vue';
import VueOperations from './vues/VueOperations.vue';
import {
  creerEntrepot,
  creerProduit,
  listerEntrepots,
  listerProduits,
  modifierEntrepot,
  modifierProduit,
  supprimerEntrepotApi,
  supprimerProduitApi,
  transfererProduitApi,
} from './services/api';

const vueActive = ref('tableauDeBord');
const entrepots = ref([]);
const produits = ref([]);
const notifications = ref([]);
const utilisateurConnecte = ref(lireSession());
const chargementDonnees = ref(false);
const erreurDonnees = ref('');
const suppressionDemandee = ref(null);
const suppressionEnCours = ref(false);

const composantsParVue = {
  tableauDeBord: VueTableauDeBord,
  entrepots: VueEntrepots,
  produits: VueProduits,
  operations: VueOperations,
};

const composantActif = computed(() => composantsParVue[vueActive.value]);

const titrePage = computed(() => {
  const libelles = {
    tableauDeBord: 'Tableau de bord',
    entrepots: 'Entrepots',
    produits: 'Produits',
    operations: 'Operations',
  };

  return libelles[vueActive.value];
});

function notifier(message, type = 'success') {
  const id = Date.now();
  notifications.value.unshift({ id, message, type });
  window.setTimeout(() => {
    notifications.value = notifications.value.filter((notification) => notification.id !== id);
  }, 3200);
}

const titreSuppression = computed(() => {
  if (!suppressionDemandee.value) return '';
  return suppressionDemandee.value.type === 'entrepot'
    ? 'Supprimer cet entrepot ?'
    : 'Supprimer ce produit ?';
});

const messageSuppression = computed(() => {
  const cible = suppressionDemandee.value;
  if (!cible) return '';

  if (cible.type === 'entrepot') {
    const suffixe =
      cible.nombreProduits > 0
        ? ` ${cible.nombreProduits} produit(s) associe(s) seront aussi supprimes.`
        : '';
    return `Cette action supprimera definitivement "${cible.nom}".${suffixe}`;
  }

  return `Cette action supprimera definitivement "${cible.nom}".`;
});

function lireSession() {
  try {
    return JSON.parse(localStorage.getItem('ecoStockSession')) ?? null;
  } catch {
    localStorage.removeItem('ecoStockSession');
    return null;
  }
}

function connecterUtilisateur(utilisateur) {
  const session = {
    nom: utilisateur.nom,
    email: utilisateur.email,
  };

  utilisateurConnecte.value = session;
  localStorage.setItem('ecoStockSession', JSON.stringify(session));
  if (utilisateur.tokenApi) {
    localStorage.setItem('ecoStockApiToken', utilisateur.tokenApi);
  } else {
    localStorage.removeItem('ecoStockApiToken');
  }
  notifier(`Bienvenue ${utilisateur.nom}.`);
  chargerDonnees();
}

function deconnecterUtilisateur() {
  utilisateurConnecte.value = null;
  localStorage.removeItem('ecoStockSession');
  localStorage.removeItem('ecoStockApiToken');
  notifier('Vous etes deconnecte.');
}

async function chargerDonnees() {
  chargementDonnees.value = true;
  erreurDonnees.value = '';

  try {
    const [entrepotsApi, produitsApi] = await Promise.all([listerEntrepots(), listerProduits()]);
    entrepots.value = entrepotsApi;
    produits.value = produitsApi;
  } catch (erreur) {
    erreurDonnees.value = erreur.message;
    notifier(`Chargement API impossible: ${erreur.message}`, 'error');
  } finally {
    chargementDonnees.value = false;
  }
}

async function enregistrerEntrepot(donnees) {
  try {
    if (donnees.id) {
      const entrepotModifie = await modifierEntrepot(donnees);
      entrepots.value = entrepots.value.map((entrepot) =>
        entrepot.id === donnees.id ? entrepotModifie : entrepot,
      );
      notifier('Entrepot modifie avec succes.');
      await chargerDonnees();
      return;
    }

    const nouvelEntrepot = await creerEntrepot(donnees);
    entrepots.value.push(nouvelEntrepot);
    notifier('Entrepot ajoute avec succes.');
    await chargerDonnees();
  } catch (erreur) {
    notifier(`Operation impossible: ${erreur.message}`, 'error');
  }
}

function demanderSuppressionEntrepot(id) {
  const entrepot = entrepots.value.find((element) => element.id === id);
  const nombreProduits = produits.value.filter((produit) => produit.entrepotId === id).length;

  suppressionDemandee.value = {
    type: 'entrepot',
    id,
    nom: entrepot?.nom ?? `Entrepot #${id}`,
    nombreProduits,
  };
}

async function supprimerEntrepot(id) {
  try {
    const produitsAssocies = produits.value.filter((produit) => produit.entrepotId === id);
    await Promise.all(produitsAssocies.map((produit) => supprimerProduitApi(produit.id)));
    await supprimerEntrepotApi(id);
    entrepots.value = entrepots.value.filter((entrepot) => entrepot.id !== id);
    produits.value = produits.value.filter((produit) => produit.entrepotId !== id);
    notifier('Entrepot supprime.');
    await chargerDonnees();
  } catch (erreur) {
    notifier(`Suppression impossible: ${erreur.message}`, 'error');
  }
}

async function enregistrerProduit(donnees) {
  try {
    if (donnees.id) {
      const produitModifie = await modifierProduit(donnees);
      produits.value = produits.value.map((produit) =>
        produit.id === donnees.id ? produitModifie : produit,
      );
      notifier('Produit modifie avec succes.');
      await chargerDonnees();
      return;
    }

    const nouveauProduit = await creerProduit(donnees);
    produits.value.push(nouveauProduit);
    notifier('Produit ajoute avec succes.');
    await chargerDonnees();
  } catch (erreur) {
    notifier(`Operation impossible: ${erreur.message}`, 'error');
  }
}

function demanderSuppressionProduit(id) {
  const produit = produits.value.find((element) => element.id === id);

  suppressionDemandee.value = {
    type: 'produit',
    id,
    nom: produit?.nom ?? `Produit #${id}`,
  };
}

async function supprimerProduit(id) {
  try {
    await supprimerProduitApi(id);
    produits.value = produits.value.filter((produit) => produit.id !== id);
    notifier('Produit supprime.');
    await chargerDonnees();
  } catch (erreur) {
    notifier(`Suppression impossible: ${erreur.message}`, 'error');
  }
}

function annulerSuppression() {
  if (suppressionEnCours.value) return;
  suppressionDemandee.value = null;
}

async function confirmerSuppression() {
  const cible = suppressionDemandee.value;
  if (!cible) return;

  suppressionEnCours.value = true;

  try {
    if (cible.type === 'entrepot') {
      await supprimerEntrepot(cible.id);
    } else {
      await supprimerProduit(cible.id);
    }

    suppressionDemandee.value = null;
  } finally {
    suppressionEnCours.value = false;
  }
}

async function transfererProduit({ produitId, entrepotId }) {
  try {
    const produitModifie = await transfererProduitApi({ produitId, entrepotId });
    produits.value = produits.value.map((produit) =>
      produit.id === produitId ? produitModifie : produit,
    );
    notifier('Transfert effectue avec succes.');
    await chargerDonnees();
  } catch (erreur) {
    notifier(`Transfert refuse: ${erreur.message}`, 'error');
  }
}

onMounted(() => {
  if (utilisateurConnecte.value) chargerDonnees();
});
</script>

<template>
  <VueAuthentification v-if="!utilisateurConnecte" @connexion="connecterUtilisateur" />

  <div v-else class="app-shell">
    <BarreLaterale :vue-active="vueActive" @changer-vue="vueActive = $event" />

    <div class="workspace">
      <Entete
        :titre="titrePage"
        :produits="produits"
        :entrepots="entrepots"
        :utilisateur="utilisateurConnecte"
        @deconnecter="deconnecterUtilisateur"
      />

      <main class="content-area">
        <section v-if="chargementDonnees" class="app-status">
          <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
          <span>Chargement des donnees depuis l API...</span>
        </section>

        <section v-else-if="erreurDonnees" class="app-status error">
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          <span>{{ erreurDonnees }}</span>
          <button class="button ghost" type="button" @click="chargerDonnees">
            <i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
            <span>Reessayer</span>
          </button>
        </section>

        <component
          v-else
          :is="composantActif"
          :produits="produits"
          :entrepots="entrepots"
          @enregistrer-entrepot="enregistrerEntrepot"
          @supprimer-entrepot="demanderSuppressionEntrepot"
          @enregistrer-produit="enregistrerProduit"
          @supprimer-produit="demanderSuppressionProduit"
          @transferer-produit="transfererProduit"
          @naviguer="vueActive = $event"
        />
      </main>
    </div>

  </div>

  <div v-if="suppressionDemandee" class="modal-backdrop" role="presentation">
    <section class="confirmation-dialog" role="dialog" aria-modal="true" :aria-labelledby="'titre-suppression'">
      <div class="confirmation-icon">
        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
      </div>
      <div>
        <p class="eyebrow">Validation requise</p>
        <h2 id="titre-suppression">{{ titreSuppression }}</h2>
        <p>{{ messageSuppression }}</p>
      </div>

      <div class="form-actions">
        <button class="button ghost" type="button" :disabled="suppressionEnCours" @click="annulerSuppression">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          <span>Annuler</span>
        </button>
        <button class="button danger" type="button" :disabled="suppressionEnCours" @click="confirmerSuppression">
          <i class="fa-solid" :class="suppressionEnCours ? 'fa-spinner fa-spin' : 'fa-trash-can'" aria-hidden="true"></i>
          <span>{{ suppressionEnCours ? 'Suppression...' : 'Confirmer' }}</span>
        </button>
      </div>
    </section>
  </div>

  <div class="toast-stack" aria-live="polite">
    <div
      v-for="notification in notifications"
      :key="notification.id"
      class="toast"
      :class="`toast-${notification.type}`"
    >
      {{ notification.message }}
    </div>
  </div>
</template>
