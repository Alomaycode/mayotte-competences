<script setup>
// =============================================================================
// Dernières offres publiées, lues dans l'API Eureka.
//
// Pourquoi côté navigateur (onMounted) et pas au build ? Les offres changent
// souvent : si on les figeait dans le HTML, la page d'accueil afficherait des
// offres closes jusqu'au prochain déploiement. Le référencement des offres
// sera assuré par la future page /offres (pages pré-rendues par offre).
// Dans le HTML pré-rendu, on trouve donc le titre de la section, des cartes
// « squelettes » et le lien vers toutes les offres.
//
// Sécurité : les textes de l'API sont affichés avec {{ }} (échappés par Vue),
// jamais avec v-html → pas d'injection de HTML possible.
// =============================================================================
import { ref, onMounted } from 'vue'
import { getDernieresOffres } from '../../services/eurekaApi.js'

const NOMBRE = 3
const etat = ref('chargement') // 'chargement' | 'ok' | 'vide' | 'erreur'
const offres = ref([])

// Résumé court de la description (texte brut, coupé proprement sur un mot)
function resume(texte, max = 140) {
  const propre = String(texte || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  if (propre.length <= max) return propre
  return `${propre.slice(0, propre.lastIndexOf(' ', max))}…`
}

// « il y a 3 jours », « hier »… (format français, sans bibliothèque externe)
const rtf = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' })
function depuis(dateIso) {
  if (!dateIso) return ''
  const jours = Math.round((new Date(dateIso) - Date.now()) / 86400000)
  if (jours > -1) return "aujourd'hui"
  if (jours > -31) return rtf.format(jours, 'day')
  return rtf.format(Math.round(jours / 30), 'month')
}

onMounted(async () => {
  try {
    const resultat = await getDernieresOffres(NOMBRE)
    offres.value = (resultat?.items || []).slice(0, NOMBRE)
    etat.value = offres.value.length ? 'ok' : 'vide'
  } catch (erreur) {
    console.warn('[Offres récentes] API indisponible :', erreur.message)
    etat.value = 'erreur'
  }
})
</script>

<template>
  <section class="section" aria-labelledby="offres-titre">
    <div class="container">
      <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-5">
        <div class="section-entete m-0">
          <p class="surtitre">Offres d’emploi récentes</p>
          <h2 id="offres-titre">Les dernières missions à pourvoir</h2>
          <p>Intérim, CDD, CDI : découvrez les postes proposés actuellement par ALOMAYJOB Compétences.</p>
        </div>
        <RouterLink to="/offres" class="btn btn-contour">Voir toutes nos offres <i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
      </div>

      <!-- aria-live : annonce le résultat aux lecteurs d'écran une fois chargé -->
      <div aria-live="polite" :aria-busy="etat === 'chargement' ? 'true' : 'false'">
        <div v-if="etat === 'chargement'" class="row g-4" aria-hidden="true">
          <div v-for="n in NOMBRE" :key="n" class="col-md-6 col-lg-4">
            <div class="offre offre--squelette">
              <span class="squelette w-25"></span>
              <span class="squelette squelette--titre w-75"></span>
              <span class="squelette w-50"></span>
              <span class="squelette w-100 mt-3"></span>
              <span class="squelette w-100"></span>
            </div>
          </div>
        </div>

        <div v-else-if="etat === 'ok'" class="row g-4">
          <div v-for="offre in offres" :key="offre.id" class="col-md-6 col-lg-4">
            <article class="offre">
              <div class="offre__badges">
                <span v-if="offre.contractType" class="offre__contrat">{{ offre.contractType }}</span>
                <span v-for="domaine in (offre.domains || []).slice(0, 1)" :key="domaine" class="offre__domaine">{{ domaine }}</span>
              </div>
              <h3 class="offre__titre">{{ offre.title }}</h3>
              <p class="offre__meta">
                <span v-if="offre.commune"><i class="bi bi-geo-alt" aria-hidden="true"></i> {{ offre.commune }}</span>
                <span v-if="offre.publishedAt"><i class="bi bi-clock" aria-hidden="true"></i> {{ depuis(offre.publishedAt) }}</span>
              </p>
              <p class="offre__resume">{{ resume(offre.description) }}</p>
              <RouterLink :to="{ path: '/offres', hash: `#offre-${offre.id}` }" class="offre__lien">
                Voir l’offre <span class="visually-hidden">: {{ offre.title }}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i>
              </RouterLink>
            </article>
          </div>
        </div>

        <div v-else class="offres-message">
          <i class="bi bi-briefcase" aria-hidden="true"></i>
          <p v-if="etat === 'vide'">Aucune offre n’est publiée pour le moment. Déposez votre CV : nous vous contacterons dès qu’une mission correspond à votre profil.</p>
          <p v-else>Les offres ne peuvent pas être affichées pour le moment. Réessayez dans quelques instants ou consultez la page des offres.</p>
          <RouterLink to="/candidats" class="btn btn-marque">Déposer mon CV</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.offre {
  height: 100%; display: flex; flex-direction: column; gap: .6rem;
  padding: 1.6rem; border-radius: var(--rayon-l); background: #fff;
  border: 1px solid var(--bordure); box-shadow: var(--ombre-s);
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}
.offre:not(.offre--squelette):hover { transform: translateY(-4px); box-shadow: var(--ombre-m); border-color: var(--turquoise); }
.offre__badges { display: flex; flex-wrap: wrap; gap: .4rem; }
.offre__contrat, .offre__domaine { font-size: .78rem; font-weight: 700; padding: .25rem .7rem; border-radius: 999px; }
.offre__contrat { background: var(--orange-pale); color: var(--orange-bouton-survol); text-transform: uppercase; letter-spacing: .04em; }
.offre__domaine { background: var(--turquoise-pale); color: var(--turquoise-fonce); }
.offre__titre { font-size: 1.25rem; font-weight: 700; margin: .2rem 0 0; }
.offre__meta { display: flex; flex-wrap: wrap; gap: .3rem 1rem; margin: 0; font-size: .9rem; color: var(--texte-doux); }
.offre__resume { color: var(--texte-doux); line-height: 1.6; margin: .3rem 0 .6rem; }
.offre__lien { margin-top: auto; font-weight: 700; text-decoration: none; display: inline-flex; gap: .4rem; align-items: center; }
.offre__lien i { transition: transform .15s ease; }
.offre__lien:hover i { transform: translateX(4px); }

/* Cartes « squelettes » pendant le chargement */
.offre--squelette { gap: .8rem; }
.squelette { display: block; height: 12px; border-radius: 6px; background: linear-gradient(90deg, #edf3f3 25%, #f7fafa 50%, #edf3f3 75%); background-size: 200% 100%; animation: brille 1.4s infinite linear; }
.squelette--titre { height: 22px; }
@keyframes brille { to { background-position: -200% 0; } }

.offres-message { text-align: center; padding: 2.5rem 1.5rem; border-radius: var(--rayon-l); background: var(--turquoise-pale); }
.offres-message i { font-size: 2rem; color: var(--turquoise-fonce); }
.offres-message p { max-width: 560px; margin: 1rem auto 1.5rem; color: var(--texte); }
</style>
