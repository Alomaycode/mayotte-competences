<script setup>
// Affiche une valeur légale, ou « à compléter » (en orange) si elle manque encore.
defineProps({ valeur: { type: [String, Number], default: null } })
</script>

<template>
  <template v-if="valeur">{{ valeur }}</template>
  <span v-else class="a-completer">à compléter</span>
</template>
