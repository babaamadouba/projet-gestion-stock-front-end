<script setup>
import { computed, reactive, watch } from 'vue';

const props = defineProps({
  produit: {
    type: Object,
    default: null,
  },
  produits: {
    type: Array,
    required: true,
  },
  entrepots: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['valider', 'annuler']);

const formulaire = reactive({
  produitId: null,
  entrepotId: null,
});

const produitSelectionne = computed(() =>
  props.produits.find((produit) => produit.id === Number(formulaire.produitId)),
);

const entrepotsCibles = computed(() =>
  props.entrepots.filter((entrepot) => entrepot.id !== produitSelectionne.value?.entrepotId),
);

watch(
  () => [props.produit, props.produits, props.entrepots],
  () => {
    formulaire.produitId = props.produit?.id ?? props.produits[0]?.id ?? null;
    const entrepotActuelId = props.produit?.entrepotId ?? props.produits[0]?.entrepotId;
    formulaire.entrepotId =
      props.entrepots.find((entrepot) => entrepot.id !== entrepotActuelId)?.id ?? null;
  },
  { immediate: true, deep: true },
);

watch(produitSelectionne, (produit) => {
  formulaire.entrepotId =
    props.entrepots.find((entrepot) => entrepot.id !== produit?.entrepotId)?.id ?? null;
});

function validerFormulaire() {
  emit('valider', {
    produitId: Number(formulaire.produitId),
    entrepotId: Number(formulaire.entrepotId),
  });
}
</script>

<template>
  <form class="entity-form" @submit.prevent="validerFormulaire">
    <label>
      Produit
      <select v-model.number="formulaire.produitId" required>
        <option v-for="produit in produits" :key="produit.id" :value="produit.id">
          {{ produit.nom }}
        </option>
      </select>
    </label>

    <label>
      Entrepot cible
      <select v-model.number="formulaire.entrepotId" required>
        <option v-for="entrepot in entrepotsCibles" :key="entrepot.id" :value="entrepot.id">
          {{ entrepot.nom }}
        </option>
      </select>
    </label>

    <div class="form-actions">
      <button class="button ghost" type="button" @click="$emit('annuler')">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        <span>Annuler</span>
      </button>
      <button class="button primary" type="submit">
        <i class="fa-solid fa-right-left" aria-hidden="true"></i>
        <span>Transferer</span>
      </button>
    </div>
  </form>
</template>
