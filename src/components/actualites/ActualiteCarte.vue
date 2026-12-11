<script setup>
// Carte d'une actualité (reprise de NewsCard.vue d'Eureka), utilisée dans
// « À lire aussi » en bas de la page d'une actualité.
import { RouterLink } from 'vue-router'

defineProps({
  actualite: { type: Object, required: true },
  niveau: { type: String, default: 'h3' } // niveau de titre selon la page
})
</script>

<template>
  <article class="actu">
    <RouterLink :to="actualite.chemin" class="actu__image" tabindex="-1" aria-hidden="true">
      <img v-if="actualite.image" :src="actualite.image.url" alt="" width="800" height="600" loading="lazy" decoding="async" />
      <span v-else class="actu__sans-image">ALOMAYJOB</span>
    </RouterLink>

    <div>
      <p class="actu__meta">
        <time v-if="actualite.date" :datetime="actualite.date">{{ actualite.dateLibelle }}</time>
        <span v-if="!actualite.estDuSite" class="actu__source">{{ actualite.source }}</span>
      </p>
      <component :is="niveau" class="actu__titre">
        <RouterLink :to="actualite.chemin">{{ actualite.titre }}</RouterLink>
      </component>
      <p class="actu__resume">{{ actualite.resume }}</p>
    </div>
  </article>
</template>

<style scoped>
.actu { display: grid; gap: 18px; align-content: start; }
.actu__image { display: block; overflow: hidden; border-radius: 28px 28px 28px 64px; background: var(--turquoise-pale); aspect-ratio: 4 / 3; }
.actu__image img { width: 100%; height: 100%; object-fit: cover; transition: transform .3s ease; }
.actu:hover .actu__image img { transform: scale(1.03); }
.actu__sans-image { display: grid; place-items: center; height: 100%; font-family: var(--police-titres); font-weight: 800; font-size: 1.8rem; color: var(--turquoise); }
.actu__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin: 0; color: var(--texte-doux); font-size: .98rem; }
.actu__source { padding: 2px 12px; border-radius: 999px; background: var(--turquoise-pale); color: var(--turquoise-nuit); font-weight: 600; }
.actu__titre { margin-top: 8px; font-size: 1.3rem; font-weight: 700; line-height: 1.2; }
.actu__titre a { color: var(--turquoise-nuit); text-decoration: none; }
.actu__titre a:hover { text-decoration: underline; text-decoration-color: var(--orange); text-decoration-thickness: 3px; }
.actu__resume { margin-top: 10px; color: var(--texte-doux); }
</style>
