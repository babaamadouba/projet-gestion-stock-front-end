<script setup>
import { reactive, watch } from 'vue';
import { optionsEtat } from '../../donnees/donneesSimulees';

const props = defineProps({
  produit: {
    type: Object,
    default: null,
  },
  entrepots: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['valider', 'annuler']);

const formulaire = reactive({
  id: null,
  nom: '',
  quantite: 1,
  dateExpiration: '',
  etat: 'disponible',
  entrepotId: null,
});

watch(
  () => [props.produit, props.entrepots],
  () => {
    formulaire.id = props.produit?.id ?? null;
    formulaire.nom = props.produit?.nom ?? '';
    formulaire.quantite = props.produit?.quantite ?? 1;
    formulaire.dateExpiration = props.produit?.dateExpiration ?? '';
    formulaire.etat = props.produit?.etat ?? 'disponible';
    formulaire.entrepotId = props.produit?.entrepotId ?? props.entrepots[0]?.id ?? null;
  },
  { immediate: true, deep: true },
);

function validerFormulaire() {
  emit('valider', {
    id: formulaire.id,
    nom: formulaire.nom.trim(),
    quantite: Number(formulaire.quantite),
    dateExpiration: formulaire.dateExpiration,
    etat: formulaire.etat,
    entrepotId: Number(formulaire.entrepotId),
  });
}
</script>

<template>
  <form class="entity-form" @submit.prevent="validerFormulaire">
    <label>
      Nom
      <input v-model="formulaire.nom" type="text" required placeholder="Nom du produit" />
    </label>

    <div class="form-grid">
      <label>
        Quantite
        <input v-model.number="formulaire.quantite" type="number" min="1" required />
      </label>

      <label>
        Expiration
        <input v-model="formulaire.dateExpiration" type="date" required />
      </label>
    </div>

    <div class="form-grid">
      <label>
        Etat
        <select v-model="formulaire.etat" required>
          <option v-for="etat in optionsEtat" :key="etat.valeur" :value="etat.valeur">
            {{ etat.libelle }}
          </option>
        </select>
      </label>

      <label>
        Entrepot
        <select v-model.number="formulaire.entrepotId" required>
          <option v-for="entrepot in entrepots" :key="entrepot.id" :value="entrepot.id">
            {{ entrepot.nom }}
          </option>
        </select>
      </label>
    </div>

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
