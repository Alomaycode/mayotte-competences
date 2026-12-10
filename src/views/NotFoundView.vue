<script setup>
// Page 404 : pré-rendue dans dist/404/index.html, servie par Azure Static Web
// Apps (staticwebapp.config.json → responseOverrides) avec le code HTTP 404,
// pour que Google n'indexe pas les adresses inexistantes.
import { useHead } from '@unhead/vue'

useHead({
  title: 'Page introuvable | ALOMAYJOB Compétences',
  meta: [{ name: 'robots', content: 'noindex' }]
})
</script>

<template>
  <section class="section">
    <div class="container text-center" style="max-width: 640px">
      <p class="display-1 fw-bold titre-police" style="color: var(--turquoise)">404</p>
      <h1 class="h2 fw-bold mb-3">Cette page est introuvable</h1>
      <p class="text-secondary mb-4">L'adresse a peut-être changé avec la refonte du site.</p>
      <RouterLink to="/" class="btn btn-marque">Retour à l'accueil</RouterLink>
    </div>
  </section>
</template>
