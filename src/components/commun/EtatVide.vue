<script setup>
defineProps({
  titre: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
});
</script>

<template>
  <div class="empty-state">
    <strong>{{ titre }}</strong>
    <p>{{ message }}</p>
  </div>
</template>
