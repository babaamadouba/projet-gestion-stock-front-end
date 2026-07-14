<script setup>
defineProps({
  vueActive: {
    type: String,
    required: true,
  },
});

defineEmits(['changer-vue']);

const elementsNavigation = [
  { id: 'tableauDeBord', libelle: 'Tableau de bord', icone: 'fa-chart-pie' },
  { id: 'entrepots', libelle: 'Entrepots', icone: 'fa-warehouse' },
  { id: 'produits', libelle: 'Produits', icone: 'fa-boxes-stacked' },
  { id: 'operations', libelle: 'Operations', icone: 'fa-right-left' },
];
</script>

<template>
  <aside class="sidebar">
    <div class="brand-block">
      <div class="brand-mark">ES</div>
      <div>
        <strong>Eco-Stock</strong>
        <span>Inventaire solidaire</span>
      </div>
    </div>

    <nav class="side-nav" aria-label="Navigation principale">
      <button
        v-for="element in elementsNavigation"
        :key="element.id"
        type="button"
        :class="{ active: vueActive === element.id }"
        @click="$emit('changer-vue', element.id)"
      >
        <i class="fa-solid nav-icon" :class="element.icone" aria-hidden="true"></i>
        <span>{{ element.libelle }}</span>
      </button>
    </nav>
  </aside>
</template>
