<script setup>
// =============================================================================
// Liste des offres de la page Candidats, avec filtres et pagination.
// Reprise de CandidatOffers.vue (Eureka preprod), aux couleurs d'ALOMAYJOB.
//
// - Les filtres s'appliquent dès la saisie (pas de bouton « Rechercher »).
// - La recherche de l'accueil arrive ici avec ?q=… : le mot-clé est repris.
// - Les textes de l'API sont affichés avec {{ }} (échappés par Vue), jamais
//   avec v-html : aucune injection de HTML possible.
// =============================================================================
import { ref, computed, watch, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useOffres } from '../../composables/useOffres.js'
import { LIBELLES_CONTRAT, dateUtc } from '../../utils/offres.js'
import { secteurDe } from '../../utils/secteurs.js'

const { offres } = useOffres()

const PAR_PAGE = 6

const recherche = ref('')
const secteur = ref('')
const contrat = ref('')
const page = ref(1)

// Secteurs proposés dans le filtre : ceux des offres en ligne, sans doublon
const secteurs = computed(() =>
  [...new Set(offres.value.map((o) => o.domaine).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'))
)

// Dates relatives (« il y a 2 jours ») et badge « Nouveau » : calculés dans le
// navigateur du visiteur, pas au build (sinon la page afficherait une date figée).
const maintenant = ref(null)
onMounted(() => {
  maintenant.value = Date.now()
  // Mot-clé venu de la recherche de l'accueil (/candidats/?q=maçon#offres)
  const q = new URLSearchParams(window.location.search).get('q')
  if (q) recherche.value = q.slice(0, 80)
})
const JOUR = 86_400_000
const ageEnJours = (publieeLe) =>
  maintenant.value && publieeLe ? Math.floor((maintenant.value - dateUtc(publieeLe).getTime()) / JOUR) : null
function dateRelative(publieeLe) {
  const j = ageEnJours(publieeLe)
  if (j === null || j < 0) return null
  if (j === 0) return "Aujourd'hui"
  if (j === 1) return 'Hier'
  if (j < 30) return `Il y a ${j} jours`
  return null
}
const estNouvelle = (publieeLe) => {
  const j = ageEnJours(publieeLe)
  return j !== null && j >= 0 && j < 7
}

// Recherche sans accents ni majuscules (« manoeuvre » trouve « Manœuvre »)
const normaliser = (s) => String(s).replace(/œ/g, 'oe').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const filtrees = computed(() => {
  const mots = normaliser(recherche.value).split(/\s+/).filter(Boolean)
  return offres.value.filter((o) => {
    const texte = normaliser(`${o.titre} ${o.extrait} ${o.commune ?? ''} ${o.domaine ?? ''}`)
    return (
      mots.every((m) => texte.includes(m)) &&
      (!secteur.value || o.domaine === secteur.value) &&
      (!contrat.value || o.cleContrat === contrat.value)
    )
  })
})

const nombrePages = computed(() => Math.max(1, Math.ceil(filtrees.value.length / PAR_PAGE)))
const visibles = computed(() => filtrees.value.slice((page.value - 1) * PAR_PAGE, page.value * PAR_PAGE))
const filtresActifs = computed(() => Boolean(recherche.value || secteur.value || contrat.value))

// Tout changement de filtre ramène à la première page
watch([recherche, secteur, contrat], () => { page.value = 1 })

const liste = ref(null)
function allerA(n) {
  page.value = n
  liste.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function effacer() {
  recherche.value = ''
  secteur.value = ''
  contrat.value = ''
}

// Couleur de la carte : celle du secteur (turquoise ou orange, comme sur l'accueil)
const teinte = (o) => secteurDe(o.domaine)
</script>

<template>
  <section id="offres" class="section offres" aria-labelledby="offres-titre">
    <div class="container">
      <div class="section-entete">
        <p class="surtitre">Offres d’emploi</p>
        <h2 id="offres-titre">Offres d'emploi à Mayotte</h2>
        <p>Une sélection de missions et de postes proposés par ALOMAYJOB Compétences, partout sur l'île.</p>
      </div>

      <form class="filtres" role="search" aria-label="Filtrer les offres d'emploi" @submit.prevent>
        <div class="champ champ--recherche">
          <label for="filtre-mot-cle">Métier, mot-clé ou commune</label>
          <input id="filtre-mot-cle" v-model="recherche" type="search" maxlength="80" placeholder="Ex. : manœuvre, Mamoudzou…" autocomplete="off" />
        </div>
        <div class="champ">
          <label for="filtre-secteur">Secteur d'activité</label>
          <select id="filtre-secteur" v-model="secteur">
            <option value="">Tous les secteurs</option>
            <option v-for="s in secteurs" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
        <fieldset class="contrats">
          <legend>Type de contrat</legend>
          <div class="contrats__choix">
            <label class="pastille">
              <input v-model="contrat" type="radio" name="contrat" value="" />
              <span>Tous</span>
            </label>
            <label v-for="(libelle, valeur) in LIBELLES_CONTRAT" :key="valeur" class="pastille">
              <input v-model="contrat" type="radio" name="contrat" :value="valeur" />
              <span>{{ libelle }}</span>
            </label>
          </div>
        </fieldset>
      </form>

      <div ref="liste" class="resultat">
        <p class="resultat__compte" role="status">
          <strong>{{ filtrees.length }}</strong>
          {{ filtrees.length > 1 ? 'offres correspondent' : 'offre correspond' }} à votre recherche
          <button v-if="filtresActifs" type="button" class="resultat__effacer" @click="effacer">Effacer les filtres</button>
        </p>
      </div>

      <ul v-if="visibles.length" class="grille">
        <li v-for="o in visibles" :key="o.id" class="carte" :class="`carte--${teinte(o).teinte}`">
          <!-- Visuel : l'icône du secteur sur un fond à sa couleur (décoratif, aucune image à charger) -->
          <div class="carte__visuel">
            <div class="carte__illustration" aria-hidden="true">
              <span><i class="bi" :class="teinte(o).icone"></i></span>
            </div>
            <span v-if="o.contrat" class="carte__contrat">{{ o.contrat }}</span>
            <span v-if="estNouvelle(o.publieeLe)" class="carte__nouveau">Nouveau</span>
          </div>

          <div class="carte__corps">
            <p v-if="o.domaine" class="carte__secteur">{{ o.domaine }}</p>
            <!-- Le lien du titre couvre toute la carte (voir .carte__lien::after) -->
            <h3><RouterLink class="carte__lien" :to="o.chemin">{{ o.titre }}</RouterLink></h3>

            <ul class="carte__infos">
              <li v-if="o.commune"><i class="bi bi-geo-alt" aria-hidden="true"></i> {{ o.commune }}</li>
              <li v-if="o.postes"><i class="bi bi-people" aria-hidden="true"></i> {{ o.postes }} {{ o.postes > 1 ? 'postes' : 'poste' }}</li>
              <li v-if="o.salaire"><i class="bi bi-currency-euro" aria-hidden="true"></i> {{ o.salaire }}</li>
            </ul>

            <p v-if="o.extrait" class="carte__texte">{{ o.extrait }}</p>
            <p v-else class="carte__texte carte__texte--vide"></p>

            <div class="carte__bas">
              <span class="carte__ref">
                <template v-if="dateRelative(o.publieeLe)">
                  <i class="bi bi-calendar3" aria-hidden="true"></i>
                  <span class="visually-hidden">Publiée : </span>{{ dateRelative(o.publieeLe) }}
                </template>
                <template v-else-if="o.dateLibelle">Publiée le {{ o.dateLibelle }}</template>
                <template v-else>Réf. {{ o.ref }}</template>
              </span>
              <RouterLink class="carte__postuler" :to="`${o.chemin}#postuler`">
                Postuler<span class="visually-hidden"> : {{ o.titre }}</span>
                <i class="bi bi-arrow-right" aria-hidden="true"></i>
              </RouterLink>
            </div>
          </div>
        </li>
      </ul>

      <div v-else class="vide">
        <p><strong>Aucune offre ne correspond à votre recherche pour le moment.</strong></p>
        <p>Déposez quand même votre CV : nous vous contacterons dès qu'une mission correspond à votre profil.</p>
        <div class="vide__actions">
          <a class="btn btn-marque" href="#candidature">Déposer mon CV</a>
          <button v-if="filtresActifs" type="button" class="btn btn-contour" @click="effacer">Voir toutes les offres</button>
        </div>
      </div>

      <nav v-if="nombrePages > 1" class="pagination-offres" aria-label="Pages des offres">
        <button type="button" :disabled="page === 1" @click="allerA(page - 1)">
          <i class="bi bi-arrow-left" aria-hidden="true"></i>
          <span class="visually-hidden">Page précédente</span>
        </button>
        <button
          v-for="n in nombrePages"
          :key="n"
          type="button"
          class="pagination-offres__page"
          :aria-current="n === page ? 'page' : undefined"
          @click="allerA(n)"
        >
          <span class="visually-hidden">Page </span>{{ n }}
        </button>
        <button type="button" :disabled="page === nombrePages" @click="allerA(page + 1)">
          <i class="bi bi-arrow-right" aria-hidden="true"></i>
          <span class="visually-hidden">Page suivante</span>
        </button>
      </nav>
    </div>
  </section>
</template>

<style scoped>
.offres { background: var(--sable); }

/* Filtres : une barre blanche arrondie posée sur le fond clair */
.filtres {
  display: grid;
  grid-template-columns: 1.4fr 1fr auto;
  gap: 18px 24px;
  align-items: end;
  padding: clamp(18px, 2.4vw, 26px);
  border-radius: var(--rayon-l);
  background: #fff;
  box-shadow: 0 18px 40px -28px rgba(11, 59, 64, 0.35);
}
.champ { display: grid; gap: 8px; min-width: 0; }
.champ label, .contrats legend { font-family: var(--police-titres); font-weight: 700; font-size: 0.95rem; color: var(--turquoise-nuit); }
.champ input, .champ select {
  width: 100%;
  min-height: 50px;
  padding: 10px 16px;
  border: 1.5px solid var(--trait);
  border-radius: var(--rayon-s);
  background: var(--sable);
  font: inherit;
  color: var(--encre);
}
.champ input:focus, .champ select:focus { border-color: var(--turquoise-fonce); background: #fff; outline: none; box-shadow: 0 0 0 3px var(--turquoise-pale); }
.champ--recherche input {
  padding-left: 44px;
  background: var(--sable) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' fill='none' stroke='%235b6b6e' stroke-width='2' stroke-linecap='round' viewBox='0 0 24 24'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E") no-repeat 15px center;
}

.contrats { margin: 0; padding: 0; border: 0; min-width: 0; }
.contrats legend { float: none; width: auto; padding: 0; margin-bottom: 8px; }
.contrats__choix { display: flex; flex-wrap: wrap; gap: 6px; }
.pastille input { position: absolute; opacity: 0; pointer-events: none; }
.pastille span {
  display: inline-flex;
  align-items: center;
  min-height: 50px;
  padding: 0 18px;
  border: 1.5px solid var(--trait);
  border-radius: 999px;
  font-weight: 600;
  color: var(--turquoise-nuit);
  cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease;
}
.pastille span:hover { border-color: var(--turquoise-fonce); }
.pastille input:checked + span { background: var(--turquoise-fonce); border-color: var(--turquoise-fonce); color: #fff; }
.pastille input:focus-visible + span { outline: 3px solid var(--orange); outline-offset: 3px; }

.resultat { scroll-margin-top: calc(var(--hauteur-entete) + 24px); }
.resultat__compte { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; margin: 28px 0 20px; color: var(--texte-doux); }
.resultat__compte strong { font-family: var(--police-titres); color: var(--turquoise-nuit); font-size: 1.15rem; }
.resultat__effacer {
  margin-left: 8px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-weight: 700;
  color: var(--turquoise-fonce);
  text-decoration: underline;
  text-underline-offset: 0.18em;
  cursor: pointer;
}

/* ---------- Cartes d'offre ---------- */
.grille { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(16px, 2.4vw, 24px); }
.carte {
  --couleur: var(--turquoise);
  --couleur-foncee: var(--turquoise-fonce);
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  /* Même découpe que les cartes de l'accueil */
  border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 56px;
  background: #fff;
  border: 1px solid #e3eeee;
  transition: transform .2s ease, box-shadow .2s ease;
}
.carte--orange { --couleur: var(--orange); --couleur-foncee: var(--orange-bouton); }
.carte:hover { transform: translateY(-4px); box-shadow: 0 22px 40px -26px rgba(11, 59, 64, 0.45); }

/* Visuel : l'icône du secteur en grand sur un fond à sa couleur, avec des cercles décoratifs */
.carte__visuel { position: relative; aspect-ratio: 16 / 9; overflow: hidden; }
.carte__illustration {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at 85% 20%, color-mix(in srgb, var(--couleur) 22%, transparent) 0 18%, transparent 18.5%),
    radial-gradient(circle at 12% 90%, color-mix(in srgb, var(--couleur) 14%, transparent) 0 26%, transparent 26.5%),
    color-mix(in srgb, var(--couleur) 12%, #fff);
}
.carte__illustration span {
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  border-radius: 26px 26px 26px 8px;
  background: var(--couleur);
  color: #fff;
  font-size: 40px;
  box-shadow: 0 16px 30px -14px color-mix(in srgb, var(--couleur) 80%, #000);
  transition: transform .4s cubic-bezier(.2, .7, .2, 1);
}
.carte:hover .carte__illustration span { transform: rotate(-6deg) scale(1.05); }
.carte__contrat, .carte__nouveau {
  position: absolute;
  top: 14px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  box-shadow: 0 6px 14px -8px rgba(11, 59, 64, 0.5);
}
.carte__contrat { left: 14px; background: #fff; color: var(--turquoise-nuit); }
.carte__nouveau { right: 14px; background: var(--orange-bouton); color: #fff; }

.carte__corps { display: flex; flex: 1; flex-direction: column; padding: 20px 22px 22px; }
/* Le titre porte le petit trait du menu au survol */
.carte h3 {
  margin: 12px 0 0;
  padding-bottom: 10px;
  font-size: 1.2rem;
  font-weight: 700;
  background: linear-gradient(var(--couleur), var(--couleur)) left bottom / 0 4px no-repeat;
  transition: background-size .25s ease;
}
.carte:hover h3, .carte:has(.carte__lien:focus-visible) h3 { background-size: 28px 4px; }
.carte__lien { color: inherit; text-decoration: none; }
.carte__lien::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.carte__lien:focus-visible { outline: none; }
.carte:has(.carte__lien:focus-visible) { outline: 3px solid var(--orange); outline-offset: 3px; }
.carte__postuler { position: relative; z-index: 1; }

/* Secteur : étiquette teintée de sa couleur */
.carte__secteur {
  align-self: flex-start;
  margin: 0;
  padding: 3px 10px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--couleur) 12%, #fff);
  color: var(--couleur-foncee);
  font-size: 0.82rem;
  font-weight: 700;
}
.carte__infos { list-style: none; display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 4px 0 0; padding: 0; color: var(--turquoise-nuit); font-size: 0.93rem; font-weight: 600; }
.carte__infos li { display: inline-flex; align-items: center; gap: 6px; }
.carte__infos i { color: var(--couleur-foncee); }
.carte__texte {
  flex: 1;
  margin: 12px 0 0;
  color: var(--texte-doux);
  font-size: 0.97rem;
  /* Trois lignes au plus : la suite est sur la fiche de l'offre */
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.carte__texte--vide { display: block; }
.carte__bas {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e3eeee;
}
.carte__ref { display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; color: var(--texte-doux); }
.carte__postuler {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 6px 18px;
  border-radius: 999px;
  background: var(--turquoise-fonce);
  color: #fff;
  font-family: var(--police-titres);
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  transition: background-color .15s ease;
}
.carte__postuler i { transition: transform .2s ease; }
.carte__postuler:hover { background: var(--orange-bouton); color: #fff; }
.carte__postuler:hover i { transform: translateX(3px); }

.vide { padding: clamp(24px, 4vw, 40px); border-radius: var(--rayon-l); background: var(--turquoise-pale); display: grid; gap: 10px; max-width: 720px; }
.vide p { margin: 0; }
.vide__actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 10px; }

.pagination-offres { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: clamp(28px, 4vw, 44px); }
.pagination-offres button {
  display: grid;
  place-items: center;
  min-width: 46px;
  height: 46px;
  padding: 0 12px;
  border: 1.5px solid var(--trait);
  border-radius: 999px;
  background: #fff;
  font-family: var(--police-titres);
  font-weight: 700;
  font-size: 1rem;
  color: var(--turquoise-nuit);
  cursor: pointer;
}
.pagination-offres button:hover:not(:disabled) { border-color: var(--turquoise-fonce); }
.pagination-offres button:disabled { opacity: 0.4; cursor: default; }
.pagination-offres__page[aria-current='page'] { background: var(--turquoise-fonce); border-color: var(--turquoise-fonce); color: #fff; }

@media (max-width: 980px) {
  .filtres { grid-template-columns: 1fr 1fr; }
  .contrats { grid-column: 1 / -1; }
  .grille { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 620px) {
  .filtres { grid-template-columns: 1fr; }
  .grille { grid-template-columns: 1fr; }
  .pastille span { min-height: 44px; padding: 0 14px; }
}
</style>
