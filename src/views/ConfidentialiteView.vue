<script setup>
// =============================================================================
// Politique de confidentialité. Base reprise du site du groupe (Alomayjob) et
// d'aloalo-front (preprod), adaptée à ce site : dépôt de CV, comptes candidats
// et entreprises, candidatures, demandes de personnel, messages de contact.
// Valeurs à valider dans src/config/legal.js.
// =============================================================================
import { RouterLink } from 'vue-router'
import { usePageSeo } from '../composables/usePageSeo.js'
import { SITE } from '../config/site.js'
import { CONSERVATION_CANDIDATS, EDITEUR } from '../config/legal.js'
import PageLegale from '../components/commun/PageLegale.vue'

usePageSeo('confidentialite')

const SOMMAIRE = [
  { id: 'responsable', titre: 'Responsable du traitement' },
  { id: 'donnees', titre: 'Données collectées' },
  { id: 'finalites', titre: 'Finalités et bases légales' },
  { id: 'destinataires', titre: 'Destinataires' },
  { id: 'hebergement', titre: 'Hébergement et transferts' },
  { id: 'conservation', titre: 'Durée de conservation' },
  { id: 'securite', titre: 'Sécurité' },
  { id: 'cookies', titre: 'Cookies et stockage local' },
  { id: 'droits', titre: 'Vos droits' }
]
</script>

<template>
  <PageLegale
    titre="Politique de confidentialité"
    chapeau="Comment nous utilisons et protégeons les informations que vous nous confiez : CV, candidatures, demandes de personnel et messages."
    :sommaire="SOMMAIRE"
    :autre="{ to: '/mentions-legales', libelle: 'Mentions légales' }"
  >
    <section id="responsable">
      <h2>1. Responsable du traitement</h2>
      <p>
        Le responsable du traitement est le {{ EDITEUR.nom }}, {{ EDITEUR.adresse }}, pour le compte de sa filiale
        {{ SITE.nom }}. Contact : <a :href="`mailto:${SITE.contact.email}`">{{ SITE.contact.email }}</a>.
      </p>
    </section>

    <section id="donnees">
      <h2>2. Données collectées</h2>
      <ul>
        <li><strong>Dépôt de CV et candidature</strong> : nom, prénom, adresse e-mail, téléphone, commune, CV, message ou lettre de motivation, offre visée.</li>
        <li><strong>Compte candidat ou entreprise</strong> : adresse e-mail et mot de passe (enregistré chiffré, jamais lisible par nos équipes).</li>
        <li><strong>Demande de personnel</strong> : nom de l'entreprise, SIRET (facultatif), nom, prénom, fonction et coordonnées du contact, description du besoin.</li>
        <li><strong>Formulaire de contact</strong> : il ouvre votre messagerie ; seul l'e-mail que vous choisissez d'envoyer nous parvient (nom, prénom, e-mail, téléphone si renseigné, entreprise, message).</li>
      </ul>
      <p>Les champs obligatoires sont signalés par un astérisque. Nous ne demandons aucune donnée sensible : merci de ne pas en indiquer dans votre CV ou vos messages.</p>
    </section>

    <section id="finalites">
      <h2>3. Finalités et bases légales</h2>
      <ul>
        <li><strong>Étudier votre candidature et vous proposer des missions ou des postes</strong> : mesures précontractuelles prises à votre demande.</li>
        <li><strong>Constituer un vivier de candidats</strong> pour vous proposer de futures missions : votre consentement, donné en cochant la case du formulaire.</li>
        <li><strong>Traiter les demandes de personnel des entreprises</strong> : mesures précontractuelles et exécution du contrat.</li>
        <li><strong>Répondre à vos messages</strong> : intérêt légitime à répondre aux sollicitations reçues.</li>
        <li><strong>Respecter nos obligations légales</strong> (travail temporaire, comptabilité) : obligation légale.</li>
      </ul>
    </section>

    <section id="destinataires">
      <h2>4. Destinataires</h2>
      <p>
        Les données sont accessibles uniquement aux personnes habilitées au sein du groupe ALOMAYJOB (conseillers en
        recrutement, administration). Lorsqu'un profil correspond à un besoin, les informations utiles à la
        candidature sont transmises à l'entreprise cliente concernée. Les données ne sont <strong>ni vendues ni cédées</strong>.
      </p>
    </section>

    <section id="hebergement">
      <h2>5. Hébergement et transferts</h2>
      <p>
        Les comptes, CV, candidatures et demandes sont enregistrés dans la plateforme de recrutement du groupe,
        hébergée sur Microsoft Azure dans l'Union européenne (région Espagne). Le site lui-même est servi par Azure
        Static Web Apps (Microsoft). Si un prestataire implique un traitement hors de l'Union européenne, ce transfert
        est encadré par des garanties appropriées (clauses contractuelles types de la Commission européenne).
      </p>
    </section>

    <section id="conservation">
      <h2>6. Durée de conservation</h2>
      <ul>
        <li><strong>CV et compte candidat</strong> : {{ CONSERVATION_CANDIDATS }}, puis suppression ou anonymisation.</li>
        <li><strong>Compte et demandes d'une entreprise</strong> : pendant la relation commerciale, puis 3 ans après le dernier contact.</li>
        <li><strong>Messages de contact</strong> : 12 mois à compter du dernier échange, puis suppression ou archivage.</li>
        <li><strong>Obligations légales</strong> : conservation plus longue si nécessaire (ex. contrats de mission, contentieux).</li>
      </ul>
    </section>

    <section id="securite">
      <h2>7. Sécurité</h2>
      <p>
        Nous mettons en œuvre des mesures techniques et organisationnelles adaptées pour protéger vos données contre
        l’accès non autorisé, la perte ou l’altération : échanges chiffrés (HTTPS), mots de passe chiffrés, contrôle du
        type et de la taille des CV déposés, accès réservé aux personnes habilitées.
      </p>
    </section>

    <section id="cookies">
      <h2>8. Cookies et stockage local</h2>
      <ul>
        <li><strong>Aucun cookie publicitaire ni de mesure d'audience</strong> n'est déposé par ce site. Si un outil de mesure d’audience est ajouté, une demande de consentement sera affichée avant tout dépôt.</li>
        <li><strong>Connexion</strong> : lorsque vous vous connectez, un jeton de connexion est enregistré dans votre navigateur (stockage local) jusqu'à son expiration ou votre déconnexion. Il est strictement nécessaire au service.</li>
        <li><strong>Carte Google</strong> : sur la page Contact, la carte n'est chargée que si vous cliquez sur « Afficher la carte ». Google peut alors déposer ses propres cookies.</li>
        <li><strong>Polices de caractères</strong> : elles sont hébergées sur ce site, sans appel à un service tiers.</li>
      </ul>
    </section>

    <section id="droits">
      <h2>9. Vos droits</h2>
      <p>Conformément au RGPD et à la loi Informatique et Libertés, vous disposez des droits suivants :</p>
      <ul>
        <li>droit d’accès, de rectification et d’effacement ;</li>
        <li>droit d’opposition et de limitation du traitement ;</li>
        <li>droit à la portabilité (dans les cas prévus) ;</li>
        <li>droit de retirer votre consentement à tout moment ;</li>
        <li>droit de définir des directives sur le sort de vos données après votre décès.</li>
      </ul>
      <p>
        Pour les exercer, écrivez-nous à <a :href="`mailto:${SITE.contact.email}`">{{ SITE.contact.email }}</a> ou via la
        page <RouterLink to="/contact">Contact</RouterLink>, en précisant l’objet de votre demande. Une preuve d’identité
        peut être demandée en cas de doute, uniquement pour éviter les usurpations. Nous répondons dans un délai d'un mois.
      </p>
      <p>
        Si vous estimez, après nous avoir contactés, que vos droits ne sont pas respectés, vous pouvez adresser une
        réclamation à la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noopener">www.cnil.fr</a>).
      </p>
    </section>
  </PageLegale>
</template>
