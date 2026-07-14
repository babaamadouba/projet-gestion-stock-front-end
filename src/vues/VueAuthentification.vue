<script setup>
import { computed, reactive, ref } from 'vue';
import { connecterApi, inscrireApi } from '../services/api';

const emit = defineEmits(['connexion']);

// Mode actif du panneau: formulaire de connexion ou formulaire d'inscription.
const mode = ref('connexion');
const erreurGlobale = ref('');
const chargement = ref(false);

// Donnees saisies dans le formulaire de connexion.
const connexion = reactive({
  email: '',
  motDePasse: '',
});

// Donnees saisies dans le formulaire d'inscription.
const inscription = reactive({
  nom: '',
  email: '',
  telephone: '',
  motDePasse: '',
  confirmation: '',
  conditions: false,
});

// Messages d'erreur affiches sous les champs de connexion.
const erreursConnexion = reactive({
  email: '',
  motDePasse: '',
});

// Messages d'erreur affiches sous les champs d'inscription.
const erreursInscription = reactive({
  nom: '',
  email: '',
  telephone: '',
  motDePasse: '',
  confirmation: '',
  conditions: '',
});

const titreFormulaire = computed(() =>
  mode.value === 'connexion' ? 'Connexion' : 'Inscription',
);

// Controle simple du format email avant de chercher ou creer un compte.
function emailValide(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Remet a zero les erreurs du formulaire courant et le message global.
function nettoyerErreurs(erreurs) {
  Object.keys(erreurs).forEach((cle) => {
    erreurs[cle] = '';
  });
  erreurGlobale.value = '';
}

function changerMode(nouveauMode) {
  // Changer d'onglet doit repartir sur un formulaire propre.
  mode.value = nouveauMode;
  nettoyerErreurs(erreursConnexion);
  nettoyerErreurs(erreursInscription);
}

function validerConnexion() {
  // Validation minimale: email et mot de passe sont obligatoires.
  nettoyerErreurs(erreursConnexion);
  let valide = true;

  if (!connexion.email.trim()) {
    erreursConnexion.email = 'Email obligatoire.';
    valide = false;
  } else if (!emailValide(connexion.email)) {
    erreursConnexion.email = 'Email invalide.';
    valide = false;
  }

  if (!connexion.motDePasse) {
    erreursConnexion.motDePasse = 'Mot de passe obligatoire.';
    valide = false;
  }

  return valide;
}

function validerInscription() {
  // Validation locale avant creation du compte dans localStorage.
  nettoyerErreurs(erreursInscription);
  let valide = true;

  if (inscription.nom.trim().length < 3) {
    erreursInscription.nom = 'Le nom doit contenir au moins 3 caracteres.';
    valide = false;
  }

  if (!inscription.email.trim()) {
    erreursInscription.email = 'Email obligatoire.';
    valide = false;
  } else if (!emailValide(inscription.email)) {
    erreursInscription.email = 'Email invalide.';
    valide = false;
  }

  if (inscription.telephone && !/^[0-9+\s-]{7,18}$/.test(inscription.telephone)) {
    erreursInscription.telephone = 'Numero de telephone invalide.';
    valide = false;
  }

  if (inscription.motDePasse.length < 8) {
    erreursInscription.motDePasse = 'Le mot de passe doit contenir au moins 8 caracteres.';
    valide = false;
  }

  if (inscription.confirmation !== inscription.motDePasse) {
    erreursInscription.confirmation = 'Les mots de passe ne correspondent pas.';
    valide = false;
  }

  if (!inscription.conditions) {
    erreursInscription.conditions = 'Veuillez accepter les conditions.';
    valide = false;
  }

  return valide;
}

async function connecter() {
  if (!validerConnexion()) return;

  chargement.value = true;

  try {
    const utilisateur = await connecterApi({
      email: connexion.email.trim(),
      motDePasse: connexion.motDePasse,
    });

    // App.vue stocke le token recu et charge ensuite les donnees API.
    emit('connexion', {
      nom: utilisateur.nom,
      email: utilisateur.email,
      tokenApi: utilisateur.token,
    });
  } catch (erreur) {
    erreurGlobale.value = erreur.message || 'Connexion impossible.';
  } finally {
    chargement.value = false;
  }
}

async function inscrire() {
  if (!validerInscription()) return;

  chargement.value = true;

  try {
    const utilisateur = await inscrireApi({
      nom: inscription.nom.trim(),
      email: inscription.email.trim().toLowerCase(),
      telephone: inscription.telephone.trim(),
      motDePasse: inscription.motDePasse,
    });

    emit('connexion', {
      nom: utilisateur.nom,
      email: utilisateur.email,
      tokenApi: utilisateur.token,
    });
  } catch (erreur) {
    erreurGlobale.value =
      erreur.message ||
      "Inscription impossible. Verifiez que l'endpoint /api/auth/register/ existe cote Django.";
  } finally {
    chargement.value = false;
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-visual" aria-label="Presentation Eco-Stock">
      <div class="auth-brand">
        <div class="brand-mark">ES</div>
        <div>
          <strong>Eco-Stock</strong>
          <span>Inventaire solidaire</span>
        </div>
      </div>

      <div class="auth-copy">
        <p class="eyebrow">Plateforme securisee</p>
        <h1>Suivez vos stocks alimentaires avec une equipe connectee.</h1>
        <p>
          Creez votre espace, controlez les entrepots, transferez les produits et gardez les
          denrees sensibles sous surveillance.
        </p>
      </div>

      <div class="auth-benefits">
        <span><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> Acces protege</span>
        <span><i class="fa-solid fa-warehouse" aria-hidden="true"></i> Gestion entrepots</span>
        <span><i class="fa-solid fa-boxes-stacked" aria-hidden="true"></i> Inventaire clair</span>
      </div>
    </section>

    <section class="auth-card" :aria-label="titreFormulaire">
      <div class="auth-tabs" role="tablist" aria-label="Choix du formulaire">
        <button
          type="button"
          :class="{ active: mode === 'connexion' }"
          role="tab"
          :aria-selected="mode === 'connexion'"
          @click="changerMode('connexion')"
        >
          <i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i>
          <span>Connexion</span>
        </button>
        <button
          type="button"
          :class="{ active: mode === 'inscription' }"
          role="tab"
          :aria-selected="mode === 'inscription'"
          @click="changerMode('inscription')"
        >
          <i class="fa-solid fa-user-plus" aria-hidden="true"></i>
          <span>Inscription</span>
        </button>
      </div>

      <div class="auth-heading">
        <p class="eyebrow">{{ mode === 'connexion' ? 'Bon retour' : 'Nouveau compte' }}</p>
        <h2>{{ titreFormulaire }}</h2>
      </div>

      <p v-if="erreurGlobale" class="form-alert">{{ erreurGlobale }}</p>

      <form v-if="mode === 'connexion'" class="auth-form" novalidate @submit.prevent="connecter">
        <label>
          Email
          <input v-model.trim="connexion.email" type="email" autocomplete="email" />
          <span v-if="erreursConnexion.email" class="field-error">{{ erreursConnexion.email }}</span>
        </label>

        <label>
          Mot de passe
          <input
            v-model="connexion.motDePasse"
            type="password"
            autocomplete="current-password"
          />
          <span v-if="erreursConnexion.motDePasse" class="field-error">
            {{ erreursConnexion.motDePasse }}
          </span>
        </label>

        <button class="button primary auth-submit" type="submit" :disabled="chargement">
          <i class="fa-solid" :class="chargement ? 'fa-spinner fa-spin' : 'fa-unlock-keyhole'" aria-hidden="true"></i>
          <span>{{ chargement ? 'Connexion...' : 'Se connecter' }}</span>
        </button>
      </form>

      <form v-else class="auth-form" novalidate @submit.prevent="inscrire">
        <label>
          Nom complet
          <input v-model.trim="inscription.nom" type="text" autocomplete="name" />
          <span v-if="erreursInscription.nom" class="field-error">{{ erreursInscription.nom }}</span>
        </label>

        <label>
          Email
          <input v-model.trim="inscription.email" type="email" autocomplete="email" />
          <span v-if="erreursInscription.email" class="field-error">
            {{ erreursInscription.email }}
          </span>
        </label>

        <label>
          Telephone
          <input v-model.trim="inscription.telephone" type="tel" autocomplete="tel" />
          <span v-if="erreursInscription.telephone" class="field-error">
            {{ erreursInscription.telephone }}
          </span>
        </label>

        <div class="form-grid">
          <label>
            Mot de passe
            <input v-model="inscription.motDePasse" type="password" autocomplete="new-password" />
            <span v-if="erreursInscription.motDePasse" class="field-error">
              {{ erreursInscription.motDePasse }}
            </span>
          </label>

          <label>
            Confirmation
            <input v-model="inscription.confirmation" type="password" autocomplete="new-password" />
            <span v-if="erreursInscription.confirmation" class="field-error">
              {{ erreursInscription.confirmation }}
            </span>
          </label>
        </div>

        <label class="check-field">
          <input v-model="inscription.conditions" type="checkbox" />
          <span>J'accepte la creation d'un compte local pour cette demonstration.</span>
        </label>
        <span v-if="erreursInscription.conditions" class="field-error">
          {{ erreursInscription.conditions }}
        </span>

        <button class="button primary auth-submit" type="submit" :disabled="chargement">
          <i class="fa-solid" :class="chargement ? 'fa-spinner fa-spin' : 'fa-user-check'" aria-hidden="true"></i>
          <span>{{ chargement ? 'Creation...' : 'Creer le compte' }}</span>
        </button>
      </form>
    </section>
  </main>
</template>
