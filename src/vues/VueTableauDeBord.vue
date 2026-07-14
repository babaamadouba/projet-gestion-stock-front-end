<script setup>
import { computed } from 'vue';
import CarteStatistique from '../components/commun/CarteStatistique.vue';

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

defineEmits(['naviguer']);

const produitsDisponibles = computed(() =>
  props.produits.filter((produit) => produit.etat === 'disponible').length,
);

const produitsPerimes = computed(() =>
  props.produits.filter((produit) => produit.etat === 'perime').length,
);

const quantiteTotale = computed(() =>
  props.produits.reduce((total, produit) => total + Number(produit.quantite), 0),
);

const chargesEntrepots = computed(() =>
  props.entrepots.map((entrepot) => {
    const quantite = props.produits
      .filter((produit) => produit.entrepotId === entrepot.id)
      .reduce((total, produit) => total + Number(produit.quantite), 0);

    return {
      ...entrepot,
      quantite,
      taux: Math.min(Math.round((quantite / entrepot.capacite) * 100), 100),
    };
  }),
);
</script>

<template>
  <section class="dashboard-grid">
    <CarteStatistique
      libelle="Produits en stock"
      :valeur="produits.length"
      ton="blue"
      icone="fa-boxes-stacked"
    />
    <CarteStatistique
      libelle="Quantite totale"
      :valeur="quantiteTotale"
      ton="green"
      icone="fa-scale-balanced"
    />
    <CarteStatistique
      libelle="Disponibles"
      :valeur="produitsDisponibles"
      ton="teal"
      icone="fa-circle-check"
    />
    <CarteStatistique
      libelle="Perimes"
      :valeur="produitsPerimes"
      ton="red"
      icone="fa-triangle-exclamation"
    />
  </section>

  <section class="two-column">
    <div class="panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Capacite</p>
          <h2>Occupation des entrepots</h2>
        </div>
        <button class="button ghost" type="button" @click="$emit('naviguer', 'entrepots')">
          <i class="fa-solid fa-list-check" aria-hidden="true"></i>
          <span>Gerer</span>
        </button>
      </div>

      <div class="load-list">
        <article v-for="entrepot in chargesEntrepots" :key="entrepot.id" class="load-item">
          <div>
            <strong>{{ entrepot.nom }}</strong>
            <span>{{ entrepot.quantite }} / {{ entrepot.capacite }} unites</span>
          </div>
          <div class="progress-track">
            <span :style="{ width: `${entrepot.taux}%` }"></span>
          </div>
          <b>{{ entrepot.taux }}%</b>
        </article>
      </div>
    </div>

    <div class="panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Flux</p>
          <h2>Actions rapides</h2>
        </div>
      </div>

      <div class="quick-actions">
        <button type="button" @click="$emit('naviguer', 'produits')">
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
          <strong>Ajouter un produit</strong>
          <span>Creer, modifier ou retirer une denree</span>
        </button>
        <button type="button" @click="$emit('naviguer', 'operations')">
          <i class="fa-solid fa-right-left" aria-hidden="true"></i>
          <strong>Transferer un produit</strong>
          <span>Appliquer la regle metier de transfert</span>
        </button>
        <button type="button" @click="$emit('naviguer', 'entrepots')">
          <i class="fa-solid fa-clipboard-check" aria-hidden="true"></i>
          <strong>Auditer un entrepot</strong>
          <span>Calculer le nombre total de produits</span>
        </button>
      </div>
    </div>
  </section>
</template>
