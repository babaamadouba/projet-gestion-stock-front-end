<script setup>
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

defineEmits(['modifier', 'supprimer', 'transferer']);

function nomEntrepot(entrepots, id) {
  return entrepots.find((entrepot) => entrepot.id === id)?.nom ?? 'Non assigne';
}

function libelleEtat(etat) {
  const libelles = {
    disponible: 'Disponible',
    reserve: 'Reserve',
    perime: 'Perime',
  };

  return libelles[etat] ?? etat;
}
</script>

<template>
  <div class="table-wrapper">
    <table>
      <thead>
        <tr>
          <th>Produit</th>
          <th>Quantite</th>
          <th>Expiration</th>
          <th>Etat</th>
          <th>Entrepot</th>
          <th class="table-actions">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="produit in produits" :key="produit.id">
          <td>
            <strong>{{ produit.nom }}</strong>
          </td>
          <td>{{ produit.quantite }}</td>
          <td>{{ produit.dateExpiration }}</td>
          <td>
            <span class="status-pill" :class="`status-${produit.etat}`">
              {{ libelleEtat(produit.etat) }}
            </span>
          </td>
          <td>{{ nomEntrepot(entrepots, produit.entrepotId) }}</td>
          <td class="table-actions">
            <button class="action-button" type="button" title="Transferer" @click="$emit('transferer', produit)">
              <i class="fa-solid fa-right-left" aria-hidden="true"></i>
              <span>Transferer</span>
            </button>
            <button class="action-button" type="button" title="Modifier" @click="$emit('modifier', produit)">
              <i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>
              <span>Modifier</span>
            </button>
            <button class="action-button danger" type="button" title="Supprimer" @click="$emit('supprimer', produit.id)">
              <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
              <span>Supprimer</span>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
