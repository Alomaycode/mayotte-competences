<script setup>
// =============================================================================
// Page provisoire pour les rubriques pas encore refondues (offres, candidats,
// entreprises, contact…). Elle évite les liens cassés dans le menu et porte la
// balise « noindex » (voir indexable: false dans src/config/site.js).
// =============================================================================
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePageSeo } from '../composables/usePageSeo.js'
import { PAGES, SITE } from '../config/site.js'

const route = useRoute()
const page = computed(() => PAGES.find((p) => p.name === route.meta.nomPage))
// Titre visible : partie avant le « | » du titre SEO
const titre = computed(() => page.value?.titre.split('|')[0].trim())

usePageSeo(route.meta.nomPage)
</script>

<template>
  <section class="section">
    <div class="container text-center" style="max-width: 680px">
      <span class="pastille-icone orange mb-4"><i class="bi bi-tools" aria-hidden="true"></i></span>
      <h1 class="fw-bold mb-3">{{ titre }}</h1>
      <p class="lead text-secondary">{{ page?.description }}</p>
      <p class="text-secondary">Cette page est en cours de refonte. En attendant, notre équipe reste joignable :</p>
      <div class="d-flex flex-wrap justify-content-center gap-3 mt-4">
        <a :href="`mailto:${SITE.contact.email}`" class="btn btn-marque"><i class="bi bi-envelope" aria-hidden="true"></i> {{ SITE.contact.email }}</a>
        <a :href="`tel:${SITE.contact.telephoneE164}`" class="btn btn-contour"><i class="bi bi-telephone" aria-hidden="true"></i> {{ SITE.contact.telephone }}</a>
      </div>
      <RouterLink to="/" class="d-inline-block mt-4">← Retour à l'accueil</RouterLink>
    </div>
  </section>
</template>
