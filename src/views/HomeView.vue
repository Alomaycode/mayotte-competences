<script setup>
// =============================================================================
// Page d'accueil : assemble les sections et déclare son SEO.
// =============================================================================
import { usePageSeo } from '../composables/usePageSeo.js'
import { SITE, urlAbsolue } from '../config/site.js'
import HeroSection from '../components/home/HeroSection.vue'
import ProfilsSection from '../components/home/ProfilsSection.vue'
import SecteursSection from '../components/home/SecteursSection.vue'
import OffresRecentes from '../components/home/OffresRecentes.vue'
import ProcessusSection from '../components/home/ProcessusSection.vue'
import AppelAction from '../components/home/AppelAction.vue'
import ActualitesSection from '../components/home/ActualitesSection.vue'

// Données structurées schema.org : aident Google à comprendre qui est
// l'entreprise (fiche, logo, coordonnées). Testables sur
// https://search.google.com/test/rich-results
const organisation = {
  '@context': 'https://schema.org',
  '@type': 'EmploymentAgency',
  '@id': `${SITE.url}/#organisation`,
  name: SITE.nom,
  description: "Agence d'intérim, d'insertion et de recrutement à Mayotte.",
  url: urlAbsolue('/'),
  logo: `${SITE.url}/img/logo-alomayjob-competences.png`,
  image: `${SITE.url}${SITE.imagePartage}`,
  email: SITE.contact.email,
  telephone: SITE.contact.telephoneE164,
  areaServed: { '@type': 'AdministrativeArea', name: 'Mayotte' },
  address: { '@type': 'PostalAddress', addressRegion: 'Mayotte', addressCountry: 'FR' },
  parentOrganization: { '@type': 'Organization', name: SITE.groupe.nom, url: SITE.groupe.url },
  sameAs: Object.values(SITE.reseaux).filter(Boolean)
}
const siteWeb = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE.url}/#site`,
  name: SITE.nom,
  url: urlAbsolue('/'),
  inLanguage: 'fr-FR',
  publisher: { '@id': `${SITE.url}/#organisation` }
}

usePageSeo('accueil', { jsonLd: [organisation, siteWeb] })
</script>

<template>
  <HeroSection />
  <ProfilsSection />
  <SecteursSection />
  <OffresRecentes />
  <ProcessusSection />
  <AppelAction />
  <!-- Actualités juste au-dessus du pied de page ; masquée tant qu'aucune actualité n'est publiée -->
  <ActualitesSection />
</template>
