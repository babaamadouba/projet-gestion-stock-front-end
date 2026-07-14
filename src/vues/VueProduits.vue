<script setup>
import { computed, ref } from 'vue';
import EtatVide from '../components/commun/EtatVide.vue';
import FormulaireTransfertProduit from '../components/operations/FormulaireTransfertProduit.vue';
import FormulaireProduit from '../components/produits/FormulaireProduit.vue';
import TableauProduits from '../components/produits/TableauProduits.vue';

const props = defineProps({
  produits: {
    type: Array,
    required: true,
  },
  entrepots: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['enregistrer-produit', 'supprimer-produit', 'transferer-produit']);

const afficherFormulaire = ref(false);
const afficherFormulaireTransfert = ref(false);
const produitSelectionne = ref(null);
const recherche = ref('');
const filtreEtat = ref('tous');

const produitsFiltres = computed(() =>
  props.produits.filter((produit) => {
    const correspondRecherche = produit.nom.toLowerCase().includes(recherche.value.toLowerCase());
    const correspondEtat = filtreEtat.value === 'tous' || produit.etat === filtreEtat.value;
    return correspondRecherche && correspondEtat;
  }),
);

function ouvrirFormulaireAjout() {
  produitSelectionne.value = null;
  afficherFormulaire.value = true;
  afficherFormulaireTransfert.value = false;
}

function ouvrirFormulaireModification(produit) {
  produitSelectionne.value = { ...produit };
  afficherFormulaire.value = true;
  afficherFormulaireTransfert.value = false;
}

function ouvrirFormulaireTransfert(produit) {
  produitSelectionne.value = { ...produit };
  afficherFormulaireTransfert.value = true;
  afficherFormulaire.value = false;
}

function enregistrerProduit(donnees) {
  emit('enregistrer-produit', donnees);
  afficherFormulaire.value = false;
  produitSelectionne.value = null;
}

function transfererProduit(donnees) {
  emit('transferer-produit', donnees);
  afficherFormulaireTransfert.value = false;
  produitSelectionne.value = null;
}
</script>

<template>
  <section class="section-card">
    <div class="section-heading">
      <div>
        <p class="eyebrow">CRUD Produits</p>
        <h2>Inventaire des denrees</h2>
      </div>
      <button class="button primary" type="button" @click="ouvrirFormulaireAjout">
        <i class="fa-solid fa-plus" aria-hidden="true"></i>
        <span>Ajouter</span>
      </button>
    </div>

    <div class="toolbar">
      <input v-model="recherche" type="search" placeholder="Rechercher un produit" />
      <select v-model="filtreEtat">
        <option value="tous">Tous les etats</option>
        <option value="disponible">Disponible</option>
        <option value="reserve">Reserve</option>
        <option value="perime">Perime</option>
      </select>
    </div>

    <FormulaireProduit
      v-if="afficherFormulaire"
      :produit="produitSelectionne"
      :entrepots="entrepots"
      @valider="enregistrerProduit"
      @annuler="afficherFormulaire = false"
    />

    <FormulaireTransfertProduit
      v-if="afficherFormulaireTransfert"
      :produit="produitSelectionne"
      :produits="produits"
      :entrepots="entrepots"
      @valider="transfererProduit"
      @annuler="afficherFormulaireTransfert = false"
    />

    <TableauProduits
      v-if="produitsFiltres.length"
      :produits="produitsFiltres"
      :entrepots="entrepots"
      @modifier="ouvrirFormulaireModification"
      @supprimer="$emit('supprimer-produit', $event)"
      @transferer="ouvrirFormulaireTransfert"
    />

    <EtatVide
      v-else
      titre="Aucun produit trouve"
      message="Modifiez les filtres ou ajoutez une nouvelle denree alimentaire."
    />
  </section>
</template>
