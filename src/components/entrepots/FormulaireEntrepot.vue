<script setup>
import { reactive, watch } from 'vue';

const props = defineProps({
  entrepot: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['valider', 'annuler']);

const formulaire = reactive({
  id: null,
  nom: '',
  localisation: '',
  capacite: 100,
});

watch(
  () => props.entrepot,
  (entrepot) => {
    formulaire.id = entrepot?.id ?? null;
    formulaire.nom = entrepot?.nom ?? '';
    formulaire.localisation = entrepot?.localisation ?? '';
    formulaire.capacite = entrepot?.capacite ?? 100;
  },
  { immediate: true },
);

function validerFormulaire() {
  emit('valider', {
    id: formulaire.id,
    nom: formulaire.nom.trim(),
    localisation: formulaire.localisation.trim(),
    capacite: Number(formulaire.capacite),
  });
}
</script>

<template>
  <form class="entity-form" @submit.prevent="validerFormulaire">
    <label>
      Nom
      <input v-model="formulaire.nom" type="text" required placeholder="Nom de l'entrepot" />
    </label>

    <label>
      Localisation
      <input v-model="formulaire.localisation" type="text" required placeholder="Quartier, ville" />
    </label>

    <label>
      Capacite
      <input v-model.number="formulaire.capacite" type="number" min="1" required />
    </label>

    <div class="form-actions">
      <button class="button ghost" type="button" @click="$emit('annuler')">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        <span>Annuler</span>
      </button>
      <button class="button primary" type="submit">
        <i class="fa-solid" :class="formulaire.id ? 'fa-pen-to-square' : 'fa-plus'" aria-hidden="true"></i>
        <span>{{ formulaire.id ? 'Modifier' : 'Ajouter' }}</span>
      </button>
    </div>
  </form>
</template>
