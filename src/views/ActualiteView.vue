<script setup>
// =============================================================================
// Page d'une actualité (reprise de pages/actualites/[slug].vue d'Eureka).
// Adresse : /actualites/{id}-{titre}/ — pré-rendue au build pour chaque
// actualité de src/data/actualites.json (voir includedRoutes dans vite.config.js).
// =============================================================================
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useActualites } from '../composables/useActualites.js'
import { usePageSeo } from '../composables/usePageSeo.js'
import { SITE, urlAbsolue } from '../config/site.js'
import ActualiteCarte from '../components/actualites/ActualiteCarte.vue'
import AppelAction from '../components/home/AppelAction.vue'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const { actualites } = useActualites()

// L'adresse commence par l'identifiant : « /actualites/3-titre-de-l-actualite/ »
const id = Number.parseInt(String(route.params.slug), 10)
const actualite = computed(() => actualites.value.find((n) => n.id === id))
const autres = computed(() => actualites.value.filter((n) => n.id !== id).slice(0, 3))

if (actualite.value) {
  const a = actualite.value
  usePageSeo(
    {
      path: a.chemin,
      titre: `${a.titre} | ${SITE.nom}`,
      description: a.resume,
      indexable: true,
      image: a.image?.url,
      imageAlt: a.image?.alt,
      type: 'article'
    },
    {
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: a.titre,
          description: a.resume,
          datePublished: a.date ?? undefined,
          image: a.images.map((i) => i.url),
          mainEntityOfPage: urlAbsolue(a.chemin),
          author: { '@type': 'Organization', name: a.source },
          publisher: {
            '@type': 'Organization',
            name: SITE.nom,
            logo: { '@type': 'ImageObject', url: `${SITE.url}/img/logo-alomayjob-competences.png` }
          }
        }
      ]
    }
  )
} else {
  // Actualité inconnue (supprimée, adresse erronée) : contenu 404, non indexé
  useHead({ meta: [{ name: 'robots', content: 'noindex' }] })
}
</script>

<template>
  <NotFoundView v-if="!actualite" />

  <template v-else>
    <article class="section article">
      <div class="container">
        <nav class="fil" aria-label="Fil d'Ariane">
          <RouterLink to="/">Accueil</RouterLink>
          <span aria-hidden="true">/</span>
          <RouterLink :to="{ path: '/', hash: '#actualites' }">Actualités</RouterLink>
        </nav>

        <header class="article__tete">
          <p class="article__meta">
            <time v-if="actualite.date" :datetime="actualite.date">{{ actualite.dateLibelle }}</time>
            <span class="article__source">{{ actualite.source }}</span>
          </p>
          <h1>{{ actualite.titre }}</h1>
        </header>

        <img
          v-if="actualite.image"
          class="article__image"
          :src="actualite.image.url"
          :alt="actualite.image.alt"
          width="1200"
          height="675"
          fetchpriority="high"
        />

        <div class="article__texte">
          <template v-for="(bloc, i) in actualite.blocs" :key="i">
            <ul v-if="bloc.type === 'ul'">
              <li v-for="ligne in bloc.elements" :key="ligne">{{ ligne }}</li>
            </ul>
            <h2 v-else-if="bloc.type === 'h'">{{ bloc.texte }}</h2>
            <p v-else>{{ bloc.texte }}</p>
          </template>
        </div>

        <ul v-if="actualite.images.length > 1" class="galerie" aria-label="Photos de l'actualité">
          <li v-for="img in actualite.images.slice(1)" :key="img.url">
            <img :src="img.url" :alt="img.alt" width="800" height="600" loading="lazy" decoding="async" />
          </li>
        </ul>
      </div>
    </article>

    <section v-if="autres.length" class="section autres" aria-labelledby="autres-titre">
      <div class="container">
        <h2 id="autres-titre">À lire aussi</h2>
        <div class="autres__grille">
          <ActualiteCarte v-for="o in autres" :key="o.id" :actualite="o" />
        </div>
      </div>
    </section>

    <AppelAction />
  </template>
</template>

<style scoped>
.article { padding-top: clamp(28px, 4vw, 48px); }
.fil { display: flex; gap: 10px; color: var(--texte-doux); font-size: .98rem; }
.fil a { color: var(--texte-doux); }

.article__tete { margin-top: 28px; max-width: 900px; }
.article__tete h1 { font-size: clamp(2rem, 4.4vw, 3.3rem); font-weight: 800; }
.article__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-bottom: 16px; color: var(--texte-doux); }
.article__source { padding: 3px 14px; border-radius: 999px; background: var(--turquoise-pale); color: var(--turquoise-nuit); font-weight: 600; }

.article__image {
  width: 100%; height: auto; max-height: 620px; object-fit: cover; margin-top: clamp(28px, 4vw, 48px);
  border-radius: 28px 28px 28px 120px; background: var(--turquoise-pale);
}

.article__texte { max-width: 68ch; margin-top: clamp(32px, 4vw, 52px); font-size: 1.15rem; line-height: 1.7; }
.article__texte p { white-space: pre-line; margin: 0; }
.article__texte > * + * { margin-top: 1.2em; }
.article__texte ul { display: grid; gap: 10px; padding: 0; list-style: none; }
.article__texte li { position: relative; padding-left: 26px; }
.article__texte li::before { content: ''; position: absolute; left: 0; top: .7em; width: 12px; height: 3px; background: var(--orange); }
.article__texte h2 { margin: 1.4em 0 0; color: var(--turquoise-nuit); font-size: clamp(1.25rem, 2.4vw, 1.5rem); line-height: 1.3; }

.galerie { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; margin: clamp(36px, 5vw, 60px) 0 0; padding: 0; list-style: none; }
.galerie img { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px; background: var(--turquoise-pale); }

.autres { background: #f6fbfb; }
.autres h2 { font-weight: 800; }
.autres__grille { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 3vw, 40px); margin-top: clamp(28px, 4vw, 44px); }
@media (max-width: 860px) { .autres__grille { grid-template-columns: 1fr; } }
</style>
