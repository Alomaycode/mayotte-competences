<script setup>
// =============================================================================
// Page Candidats : reprise de pages/candidats/index.vue d'Eureka (preprod).
// Haut de page, liste des offres filtrable, formulaire de candidature, bande
// de contact, et fenêtre de connexion pour les candidats déjà inscrits.
// Chaque offre a sa propre fiche (/offres/…/) avec ses données « JobPosting ».
// =============================================================================
import { ref } from 'vue'
import { usePageSeo } from '../composables/usePageSeo.js'
import { useOffres } from '../composables/useOffres.js'
import CandidatHero from '../components/candidats/CandidatHero.vue'
import CandidatOffres from '../components/candidats/CandidatOffres.vue'
import CandidatFormulaire from '../components/candidats/CandidatFormulaire.vue'
import ConnexionFenetre from '../components/candidats/ConnexionFenetre.vue'
import BandeContact from '../components/commun/BandeContact.vue'

usePageSeo('candidats')

const { offres } = useOffres()
const fenetreConnexion = ref(null)
</script>

<template>
  <CandidatHero :nombre-offres="offres.length" @connexion="fenetreConnexion?.ouvrir()" />
  <CandidatOffres />
  <CandidatFormulaire @connexion="(email) => fenetreConnexion?.ouvrir({ postuler: true, email })" />
  <BandeContact />
  <ConnexionFenetre ref="fenetreConnexion" />
</template>
