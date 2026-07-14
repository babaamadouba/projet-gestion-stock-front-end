<script setup>
import FormulaireTransfertProduit from '../components/operations/FormulaireTransfertProduit.vue';

defineProps({
  produits: {
    type: Array,
    required: true,
  },
  entrepots: {
    type: Array,
    required: true,
  },
});

defineEmits(['transferer-produit']);
</script>

<template>
  <section class="section-card">
    <div class="section-heading">
      <div>
        <p class="eyebrow">POST /api/products/{id}/move/</p>
        <h2>Transfert de produit</h2>
      </div>
    </div>

    <FormulaireTransfertProduit
      :produits="produits"
      :entrepots="entrepots"
      @valider="$emit('transferer-produit', $event)"
    />
  </section>
</template>
