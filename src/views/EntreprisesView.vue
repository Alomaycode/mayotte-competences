<script setup>
// =============================================================================
// Page Entreprises : reprise de pages/entreprises/index.vue d'Eureka (preprod).
// Haut de page, services, étapes de la collaboration, formulaire de demande de
// personnel, et fenêtre de connexion pour les entreprises déjà clientes.
// =============================================================================
import { ref } from 'vue'
import { usePageSeo } from '../composables/usePageSeo.js'
import { SITE } from '../config/site.js'
import PageHero from '../components/commun/PageHero.vue'
import EncartCompte from '../components/commun/EncartCompte.vue'
import ConnexionFenetre from '../components/commun/ConnexionFenetre.vue'
import AdresseFenetre from '../components/entreprises/AdresseFenetre.vue'
import EntreprisesServices from '../components/entreprises/EntreprisesServices.vue'
import EntreprisesEtapes from '../components/entreprises/EntreprisesEtapes.vue'
import EntreprisesDemande from '../components/entreprises/EntreprisesDemande.vue'

usePageSeo('entreprises')

const fenetreConnexion = ref(null)
const fenetreAdresse = ref(null)
</script>

<template>
  <PageHero
    surtitre="Espace entreprises"
    titre="Des solutions RH rapides et fiables pour vos recrutements"
    chapeau="Intérim, insertion ou recrutement durable : ALOMAYJOB Compétences vous propose des profils évalués et prêts à intervenir, partout sur l'île."
    image="entreprise_hero"
    :largeurs="[640, 800]"
    alt="Un recruteur d'ALOMAYJOB Compétences étudie des candidatures avec des candidats autour d'une table"
  >
    <div class="hero__actions">
      <a class="btn btn-marque" href="#demande"><i class="bi bi-clipboard-plus" aria-hidden="true"></i> Déposer une demande</a>
      <a class="btn btn-contour-clair" :href="`tel:${SITE.contact.telephoneE164}`"><i class="bi bi-telephone" aria-hidden="true"></i> Appeler l'agence</a>
    </div>
    <EncartCompte public="entreprise" @connexion="fenetreConnexion?.ouvrir()" @adresse="fenetreAdresse?.ouvrir()" />
    <ul class="atouts">
      <li><i class="bi bi-check-lg" aria-hidden="true"></i> Réactivité locale</li>
      <li><i class="bi bi-check-lg" aria-hidden="true"></i> Profils présélectionnés</li>
      <li><i class="bi bi-check-lg" aria-hidden="true"></i> Gestion administrative complète</li>
    </ul>
  </PageHero>
  <EntreprisesServices />
  <EntreprisesEtapes />
  <EntreprisesDemande @connexion="(email) => fenetreConnexion?.ouvrir({ email })" />
  <ConnexionFenetre ref="fenetreConnexion" public="entreprise" />
  <AdresseFenetre ref="fenetreAdresse" />
</template>

<style scoped>
.hero__actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: clamp(28px, 4vw, 40px); }
.atouts {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 28px;
  margin: clamp(32px, 4vw, 48px) 0 0;
  padding: 24px 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
  color: #fff;
  font-weight: 600;
}
.atouts li { display: flex; align-items: center; gap: 10px; }
.atouts i { color: #ffc49b; font-size: 1.15rem; }

@media (max-width: 520px) {
  .hero__actions .btn { width: 100%; justify-content: center; }
  .atouts { flex-direction: column; }
}
</style>
