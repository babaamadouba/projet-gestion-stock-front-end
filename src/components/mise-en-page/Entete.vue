<script setup>
import { computed } from 'vue';

const props = defineProps({
  titre: {
    type: String,
    required: true,
  },
  produits: {
    type: Array,
    required: true,
  },
  entrepots: {
    type: Array,
    required: true,
  },
  utilisateur: {
    type: Object,
    required: true,
  },
});

defineEmits(['deconnecter']);

const bientotExpires = computed(() => {
  const aujourdhui = new Date('2026-07-07');
  const limite = new Date('2026-07-21');

  return props.produits.filter((produit) => {
    const expiration = new Date(produit.dateExpiration);
    return expiration >= aujourdhui && expiration <= limite && produit.etat !== 'perime';
  }).length;
});
</script>

<template>
  <header class="topbar">
    <div>
      <p class="eyebrow">Gestion des stocks alimentaires</p>
      <h1>{{ titre }}</h1>
    </div>

    <div class="topbar-actions">
      <div class="mini-metric">
        <i class="fa-solid fa-boxes-stacked" aria-hidden="true"></i>
        <span>Produits</span>
        <strong>{{ produits.length }}</strong>
      </div>
      <div class="mini-metric">
        <i class="fa-solid fa-warehouse" aria-hidden="true"></i>
        <span>Entrepots</span>
        <strong>{{ entrepots.length }}</strong>
      </div>
      <div class="mini-metric warning">
        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
        <span>A surveiller</span>
        <strong>{{ bientotExpires }}</strong>
      </div>
      <div class="user-chip">
        <i class="fa-solid fa-user" aria-hidden="true"></i>
        <span>{{ utilisateur.nom }}</span>
      </div>
      <button
        class="avatar-button logout-button"
        type="button"
        title="Se deconnecter"
        aria-label="Se deconnecter"
        @click="$emit('deconnecter')"
      >
        <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
      </button>
    </div>
  </header>
</template>
