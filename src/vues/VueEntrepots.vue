<script setup>
import { computed, ref } from 'vue';
import EtatVide from '../components/commun/EtatVide.vue';
import FormulaireEntrepot from '../components/entrepots/FormulaireEntrepot.vue';
import TableauEntrepots from '../components/entrepots/TableauEntrepots.vue';
import { auditerEntrepotApi } from '../services/api';

const props = defineProps({
  entrepots: {
    type: Array,
    required: true,
  },
  produits: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['enregistrer-entrepot', 'supprimer-entrepot']);

const afficherFormulaire = ref(false);
const entrepotSelectionne = ref(null);
const entrepotAudite = ref(null);
const auditChargement = ref(false);
const auditErreur = ref('');
const auditApi = ref(null);

const resultatAudit = computed(() => {
  if (auditApi.value) return auditApi.value;
  if (!entrepotAudite.value) return null;

  return null;
});

function calculerAuditLocal(entrepot) {
  const produitsEntrepot = props.produits.filter((produit) => produit.entrepotId === entrepot.id);
  const quantiteTotale = produitsEntrepot.reduce(
    (total, produit) => total + Number(produit.quantite),
    0,
  );

  return {
    entrepotId: entrepot.id,
    nomEntrepot: entrepot.nom,
    totalProduits: produitsEntrepot.length,
    quantiteTotale,
    produitsDisponibles: produitsEntrepot.filter((produit) => produit.etat === 'disponible').length,
    produitsReserves: produitsEntrepot.filter((produit) => produit.etat === 'reserve').length,
    produitsPerimes: produitsEntrepot.filter((produit) => produit.etat === 'perime').length,
    capaciteUtilisee: quantiteTotale,
    capaciteRestante: Math.max(Number(entrepot.capacite) - quantiteTotale, 0),
  };
}

function ouvrirFormulaireAjout() {
  entrepotSelectionne.value = null;
  afficherFormulaire.value = true;
}

function ouvrirFormulaireModification(entrepot) {
  entrepotSelectionne.value = { ...entrepot };
  afficherFormulaire.value = true;
}

function enregistrerEntrepot(donnees) {
  emit('enregistrer-entrepot', donnees);
  afficherFormulaire.value = false;
  entrepotSelectionne.value = null;
}

async function auditerEntrepot(entrepot) {
  entrepotAudite.value = entrepot;
  auditChargement.value = true;
  auditErreur.value = '';
  auditApi.value = null;

  try {
    auditApi.value = await auditerEntrepotApi(entrepot.id);
  } catch (erreur) {
    auditApi.value = calculerAuditLocal(entrepot);
    auditErreur.value = '';
  } finally {
    auditChargement.value = false;
  }
}

function fermerAudit() {
  entrepotAudite.value = null;
  auditApi.value = null;
  auditErreur.value = '';
}
</script>

<template>
  <section class="section-card">
    <div class="section-heading">
      <div>
        <p class="eyebrow">CRUD Entrepots</p>
        <h2>Liste des lieux de stockage</h2>
      </div>
      <button class="button primary" type="button" @click="ouvrirFormulaireAjout">
        <i class="fa-solid fa-plus" aria-hidden="true"></i>
        <span>Ajouter</span>
      </button>
    </div>

    <FormulaireEntrepot
      v-if="afficherFormulaire"
      :entrepot="entrepotSelectionne"
      @valider="enregistrerEntrepot"
      @annuler="afficherFormulaire = false"
    />

    <TableauEntrepots
      v-if="entrepots.length"
      :entrepots="entrepots"
      :produits="produits"
      @modifier="ouvrirFormulaireModification"
      @supprimer="$emit('supprimer-entrepot', $event)"
      @auditer="auditerEntrepot"
    />

    <EtatVide
      v-else
      titre="Aucun entrepot"
      message="Ajoutez votre premier lieu de stockage pour organiser les produits."
    />
  </section>

  <section v-if="entrepotAudite" class="section-card compact">
    <div class="section-heading">
      <div>
        <p class="eyebrow">GET /api/warehouses/{{ entrepotAudite.id }}/audit/</p>
        <h2>Audit: {{ entrepotAudite.nom }}</h2>
      </div>
      <button class="button ghost" type="button" @click="fermerAudit">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        <span>Fermer</span>
      </button>
    </div>

    <div v-if="auditChargement" class="app-status inline">
      <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
      <span>Chargement de l audit...</span>
    </div>

    <div v-else-if="auditErreur" class="app-status error inline">
      <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
      <span>{{ auditErreur }}</span>
    </div>

    <div v-else-if="resultatAudit" class="audit-grid">
      <div>
        <span>Nombre total de produits</span>
        <strong>{{ resultatAudit.totalProduits }}</strong>
      </div>
      <div>
        <span>Quantite cumulee</span>
        <strong>{{ resultatAudit.quantiteTotale }}</strong>
      </div>
      <div>
        <span>Produits disponibles</span>
        <strong>{{ resultatAudit.produitsDisponibles }}</strong>
      </div>
      <div>
        <span>Capacite restante</span>
        <strong>{{ resultatAudit.capaciteRestante }}</strong>
      </div>
    </div>
  </section>
</template>
