<script setup>
defineProps({
  libelle: {
    type: String,
    required: true,
  },
  valeur: {
    type: [String, Number],
    required: true,
  },
  ton: {
    type: String,
    default: 'neutral',
  },
  icone: {
    type: String,
    default: 'fa-chart-line',
  },
});
</script>

<template>
  <article class="stat-card" :class="`tone-${ton}`">
    <div class="stat-icon">
      <i class="fa-solid" :class="icone" aria-hidden="true"></i>
    </div>
    <div>
      <span>{{ libelle }}</span>
      <strong>{{ valeur }}</strong>
    </div>
  </article>
</template>
