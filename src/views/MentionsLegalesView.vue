<script setup>
// =============================================================================
// Mentions légales. Texte de base repris du site du groupe (Alomayjob) et
// d'aloalo-front (preprod), complété par les mentions obligatoires (LCEN).
// Les informations encore inconnues sont dans src/config/legal.js.
// =============================================================================
import { RouterLink } from 'vue-router'
import { usePageSeo } from '../composables/usePageSeo.js'
import { SITE } from '../config/site.js'
import { EDITEUR, HEBERGEUR } from '../config/legal.js'
import PageLegale from '../components/commun/PageLegale.vue'
import ACompleter from '../components/commun/ACompleter.vue'

usePageSeo('mentions-legales')

// Informations de société facultatives : non affichées tant qu'elles valent null
const LIGNES_SOCIETE = [
  { cle: 'formeJuridique', libelle: 'Forme juridique' },
  { cle: 'capital', libelle: 'Capital social' },
  { cle: 'siret', libelle: 'SIRET' },
  { cle: 'rcs', libelle: 'Immatriculation' }
]

const SOMMAIRE = [
  { id: 'editeur', titre: 'Éditeur du site' },
  { id: 'hebergement', titre: 'Hébergement' },
  { id: 'propriete', titre: 'Propriété intellectuelle' },
  { id: 'responsabilite', titre: 'Responsabilité' },
  { id: 'donnees', titre: 'Données personnelles' },
  { id: 'contact', titre: 'Contact' }
]
</script>

<template>
  <PageLegale
    titre="Mentions légales"
    :chapeau="`Informations sur l'éditeur et l'hébergeur du site ${SITE.nom}.`"
    :sommaire="SOMMAIRE"
    :autre="{ to: '/confidentialite', libelle: 'Politique de confidentialité' }"
  >
    <section id="editeur">
      <h2>Éditeur du site</h2>
      <dl>
        <dt>Éditeur</dt><dd>{{ EDITEUR.nom }}</dd>
        <!-- Lignes affichées seulement si l'information est renseignée dans legal.js -->
        <template v-for="ligne in LIGNES_SOCIETE" :key="ligne.cle">
          <template v-if="EDITEUR[ligne.cle]">
            <dt>{{ ligne.libelle }}</dt><dd>{{ EDITEUR[ligne.cle] }}</dd>
          </template>
        </template>
        <dt>Adresse</dt><dd>{{ EDITEUR.adresse }}</dd>
        <dt>Téléphone</dt><dd><a :href="`tel:${SITE.contact.telephoneE164}`">{{ SITE.contact.telephone }}</a></dd>
        <dt>E-mail</dt><dd><a :href="`mailto:${SITE.contact.email}`">{{ SITE.contact.email }}</a></dd>
        <dt>Directeur de la publication</dt><dd><ACompleter :valeur="EDITEUR.directeurPublication" /></dd>
      </dl>
    </section>

    <section id="hebergement">
      <h2>Hébergement</h2>
      <p>
        Le site est hébergé par {{ HEBERGEUR.nom }}, {{ HEBERGEUR.adresse }}.
      </p>
      <p>
        Les offres d'emploi, les comptes et les candidatures sont gérés par la plateforme de recrutement du groupe
        ALOMAYJOB, hébergée sur Microsoft Azure dans l'Union européenne (région Espagne).
      </p>
    </section>

    <section id="propriete">
      <h2>Propriété intellectuelle</h2>
      <p>
        L’ensemble des contenus (textes, visuels, logos, éléments graphiques) est protégé par le droit de la
        propriété intellectuelle. Toute reproduction, représentation ou diffusion, totale ou partielle, sans
        autorisation préalable est interdite.
      </p>
    </section>

    <section id="responsabilite">
      <h2>Responsabilité</h2>
      <p>
        Les informations présentées sur ce site sont fournies à titre indicatif. Malgré le soin apporté, le groupe
        ALOMAYJOB ne peut garantir l’exactitude, l’exhaustivité ou l’actualité de toutes les informations. Les offres
        d'emploi sont publiées sous réserve de disponibilité : une offre peut être pourvue avant son retrait du site.
      </p>
    </section>

    <section id="donnees">
      <h2>Données personnelles</h2>
      <p>
        La manière dont nous traitons vos données (CV, candidatures, demandes de personnel, messages) est décrite dans
        notre <RouterLink to="/confidentialite">politique de confidentialité</RouterLink>.
      </p>
    </section>

    <section id="contact">
      <h2>Contact</h2>
      <p>
        Pour toute question, vous pouvez nous écrire via la page <RouterLink to="/contact">Contact</RouterLink> ou à
        <a :href="`mailto:${SITE.contact.email}`">{{ SITE.contact.email }}</a>.
      </p>
    </section>
  </PageLegale>
</template>
