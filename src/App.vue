<script setup>
// Gabarit commun à toutes les pages : en-tête, contenu de la page, pied de page.
import { RouterView } from 'vue-router'
import SiteHeader from './components/layout/SiteHeader.vue'
import SiteFooter from './components/layout/SiteFooter.vue'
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
