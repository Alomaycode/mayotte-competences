<script setup>
// =============================================================================
// Page Contact : reprise de pages/contact/index.vue d'Eureka (preprod).
// Trois façons de nous joindre, formulaire de message, adresse et carte.
// Données structurées « ContactPage » pour les moteurs de recherche.
// =============================================================================
import { usePageSeo } from '../composables/usePageSeo.js'
import { SITE, urlAbsolue } from '../config/site.js'
import ContactHero from '../components/contact/ContactHero.vue'
import ContactFormulaire from '../components/contact/ContactFormulaire.vue'
import ContactCarte from '../components/contact/ContactCarte.vue'

usePageSeo('contact', {
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: `Contacter ${SITE.nom}`,
      url: urlAbsolue('/contact'),
      mainEntity: {
        '@type': 'EmploymentAgency',
        '@id': `${SITE.url}/#organisation`,
        name: SITE.nom,
        telephone: SITE.contact.telephoneE164,
        email: SITE.contact.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: `${SITE.adresse.batiment}, ${SITE.adresse.quartier}`,
          addressLocality: SITE.adresse.ville,
          postalCode: SITE.adresse.codePostal,
          addressRegion: SITE.adresse.region,
          addressCountry: 'YT'
        }
      }
    }
  ]
})
</script>

<template>
  <ContactHero />
  <ContactFormulaire />
  <ContactCarte />
</template>
