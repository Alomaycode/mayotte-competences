<script setup>
// Gabarit commun à toutes les pages : en-tête, contenu de la page, pied de page.
import { RouterView } from 'vue-router'
import SiteHeader from './components/layout/SiteHeader.vue'
import SiteFooter from './components/layout/SiteFooter.vue'
import { useHead } from '@unhead/vue'
// Polices « latin » (suffisantes pour le français) : même fichier que celui des
// feuilles de style @fontsource, Vite ne le copie qu'une fois.
import exo2Latin from '@fontsource-variable/exo-2/files/exo-2-latin-wght-normal.woff2?url'
import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'

// Préchargement des polices : le texte s'affiche tout de suite dans la bonne police
useHead({
  link: [exo2Latin, interLatin].map((href) => ({
    rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: 'anonymous'
  }))
})
</script>

<template>
  <!-- Lien d'évitement : permet aux utilisateurs clavier / lecteurs d'écran d'aller directement au contenu -->
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <SiteHeader />
  <main id="contenu" tabindex="-1">
    <RouterView />
  </main>
  <SiteFooter />
</template>
