<script setup>
defineProps({
  entrepots: {
    type: Array,
    required: true,
  },
  produits: {
    type: Array,
    required: true,
  },
});

defineEmits(['modifier', 'supprimer', 'auditer']);

function nombreProduitsEntrepot(produits, id) {
  return produits.filter((produit) => produit.entrepotId === id).length;
}
</script>

<template>
  <div class="table-wrapper">
    <table>
      <thead>
        <tr>
          <th>Nom</th>
          <th>Localisation</th>
          <th>Capacite</th>
          <th>Produits</th>
          <th class="table-actions">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="entrepot in entrepots" :key="entrepot.id">
          <td>
            <strong>{{ entrepot.nom }}</strong>
          </td>
          <td>{{ entrepot.localisation }}</td>
          <td>{{ entrepot.capacite }}</td>
          <td>{{ nombreProduitsEntrepot(produits, entrepot.id) }}</td>
          <td class="table-actions">
            <button class="action-button" type="button" title="Auditer" @click="$emit('auditer', entrepot)">
              <i class="fa-solid fa-clipboard-check" aria-hidden="true"></i>
              <span>Auditer</span>
            </button>
            <button class="action-button" type="button" title="Modifier" @click="$emit('modifier', entrepot)">
              <i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>
              <span>Modifier</span>
            </button>
            <button class="action-button danger" type="button" title="Supprimer" @click="$emit('supprimer', entrepot.id)">
              <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
              <span>Supprimer</span>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
