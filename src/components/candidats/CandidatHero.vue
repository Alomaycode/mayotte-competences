<script setup>
// =============================================================================
// Haut de la page Candidats. Repris de CandidatHero.vue (Eureka preprod).
// =============================================================================
import PageHero from '../commun/PageHero.vue'
import EncartCompte from '../commun/EncartCompte.vue'

defineProps({ nombreOffres: { type: Number, default: 0 } })
defineEmits(['connexion'])
</script>

<template>
  <PageHero
    surtitre="Espace candidat"
    titre="Trouvez votre prochaine mission à Mayotte"
    chapeau="Intérim, CDD ou CDI : ALOMAYJOB Compétences vous accompagne dans votre recherche d'emploi et vous met en relation avec les entreprises qui recrutent sur le territoire."
    image="candidat_hero"
    :largeurs="[640, 800]"
    alt="Deux candidats attentifs lors d'un rendez-vous à l'agence ALOMAYJOB Compétences"
  >
    <div class="hero__actions">
      <a class="btn btn-marque" href="#candidature"><i class="bi bi-file-earmark-arrow-up" aria-hidden="true"></i> Déposer mon CV</a>
      <a class="btn btn-contour-clair" href="#offres">Voir les offres</a>
    </div>
    <EncartCompte @connexion="$emit('connexion')" />

    <!-- Trois repères rapides, lus d'un coup d'œil -->
    <ul class="reperes">
      <li><strong>{{ nombreOffres }}</strong> {{ nombreOffres > 1 ? 'offres' : 'offre' }} en ligne</li>
      <li><strong>3</strong> types de contrat</li>
      <li><strong>0 €</strong> inscription gratuite</li>
    </ul>
  </PageHero>
</template>

<style scoped>
.hero__actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: clamp(28px, 4vw, 40px); }

.reperes {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 36px;
  margin: clamp(32px, 4vw, 48px) 0 0;
  padding: 24px 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
  color: #a9c7c9;
  font-size: 0.95rem;
}
.reperes li { display: grid; }
.reperes strong {
  font-family: var(--police-titres);
  font-size: clamp(1.7rem, 2.6vw, 2.1rem);
  font-weight: 800;
  line-height: 1.1;
  color: #fff;
}

@media (max-width: 520px) {
  .hero__actions .btn { width: 100%; justify-content: center; }
  .reperes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; font-size: 0.85rem; }
}
</style>
