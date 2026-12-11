<script setup>
// =============================================================================
// Fiche d'une offre d'emploi : reprise de pages/offres/[slug].vue d'Eureka.
// Adresse : /offres/{intitulé}-{identifiant}/ — pré-rendue au build pour
// chaque offre de src/data/offres.json (voir includedRoutes, vite.config.js).
//
// SEO : données structurées « JobPosting » pour que Google puisse afficher
// l'offre dans sa recherche d'emplois. Une offre publiée après le build est
// lue en direct dans l'API (page non pré-rendue, servie par la 404 → non
// indexée tant que le site n'a pas été reconstruit, la nuit suivante).
// =============================================================================
import { ref, computed, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { usePageSeo } from '../composables/usePageSeo.js'
import { useOffres } from '../composables/useOffres.js'
import { getOffre } from '../services/eurekaApi.js'
import { construireOffre, idDepuisSlug, LIBELLES_CONTRAT, dateUtc } from '../utils/offres.js'
import { SITE } from '../config/site.js'
import ImageAdaptee from '../components/commun/ImageAdaptee.vue'
import BandeContact from '../components/commun/BandeContact.vue'
import CandidatFormulaire from '../components/candidats/CandidatFormulaire.vue'
import ConnexionFenetre from '../components/candidats/ConnexionFenetre.vue'

const route = useRoute()
const { offres } = useOffres()
const id = idDepuisSlug(route.params.slug)

// Offre connue au build (cas normal : la page est écrite en HTML)…
const enDirect = ref(null)
const offre = computed(() => enDirect.value ?? offres.value.find((o) => o.id === id) ?? null)
// … sinon (offre publiée depuis), le navigateur la lit dans l'API
const chargement = ref(false)
const introuvable = ref(false)

onMounted(async () => {
  if (!id) {
    introuvable.value = true
    return
  }
  if (offre.value?.paragraphes.length) return
  chargement.value = true
  try {
    const brute = await getOffre(id)
    if (brute) enDirect.value = construireOffre(brute)
    else introuvable.value = true
  } catch {
    introuvable.value = !offre.value
  } finally {
    chargement.value = false
  }
})

// Description découpée en blocs : un paragraphe qui commence par « Vos missions : »
// ou « Profil : » devient une rubrique avec son titre.
const blocs = computed(() =>
  (offre.value?.paragraphes ?? []).map((p) => {
    const m = p.match(/^([A-ZÀ-Ý][^:]{2,40})\s:\s(.+)$/s)
    return m ? { titre: m[1], texte: m[2].charAt(0).toUpperCase() + m[2].slice(1) } : { titre: null, texte: p }
  })
)

const faits = computed(() => {
  const o = offre.value
  if (!o) return []
  return [
    { icone: 'bi-file-earmark-text', libelle: 'Contrat', valeur: o.contrat },
    { icone: 'bi-geo-alt', libelle: 'Lieu', valeur: o.commune ? `${o.commune}, Mayotte` : null },
    { icone: 'bi-people', libelle: 'Postes', valeur: o.postes > 1 ? `${o.postes} postes` : '1 poste' },
    { icone: 'bi-clock', libelle: 'Horaires', valeur: o.horaires },
    { icone: 'bi-currency-euro', libelle: 'Rémunération', valeur: o.salaire },
    { icone: 'bi-calendar3', libelle: 'Publiée le', valeur: o.dateLibelle }
  ].filter((f) => f.valeur)
})

const fenetreConnexion = ref(null)

// ---------- Référencement (calculé au build, à partir de l'offre connue) ----------
const o0 = offre.value
if (o0) {
  const publiee = o0.publieeLe ? dateUtc(o0.publieeLe) : new Date()
  // Validité indicative : 60 jours après la publication
  const valableJusquA = new Date(publiee.getTime() + 60 * 86_400_000)
  const typeEmploi = { interim: 'TEMPORARY', cdd: 'TEMPORARY', cdi: 'FULL_TIME' }[o0.cleContrat] ?? 'OTHER'
  // Description HTML de JobPosting : on échappe <, > et & (texte de l'API)
  const echapper = (t) => t.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c])
  usePageSeo(
    {
      path: o0.chemin,
      titre: `${o0.titre}${o0.commune ? ` à ${o0.commune}` : ''} | Offre d'emploi ${SITE.nom}`,
      description: o0.extrait || `Offre d'emploi à Mayotte proposée par ${SITE.nom}, agence d'intérim et de recrutement.`,
      indexable: true,
      image: `${SITE.url}/img/photos/${o0.photo}-1280.jpg`,
      imageAlt: `Illustration : ${o0.domaine ?? 'mission'} à Mayotte`
    },
    {
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: o0.titre.replace(/\s*\(TEST\)\s*$/, ''),
          description: o0.paragraphes.map((p) => `<p>${echapper(p)}</p>`).join('') || echapper(o0.titre),
          identifier: { '@type': 'PropertyValue', name: SITE.nom, value: o0.ref },
          datePosted: publiee.toISOString().slice(0, 10),
          validThrough: valableJusquA.toISOString(),
          employmentType: typeEmploi,
          totalJobOpenings: o0.postes,
          hiringOrganization: {
            '@type': 'Organization',
            name: SITE.nom,
            sameAs: `${SITE.url}/`,
            logo: `${SITE.url}/img/logo-alomayjob-competences.png`
          },
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: o0.commune ?? 'Mayotte',
              addressRegion: 'Mayotte',
              addressCountry: 'YT'
            }
          },
          directApply: true
        }
      ]
    }
  )
} else {
  // Offre inconnue au build : page non indexée
  useHead({ title: `Offre d'emploi | ${SITE.nom}`, meta: [{ name: 'robots', content: 'noindex' }] })
}
</script>

<template>
  <div>
    <!-- En-tête de l'offre -->
    <section class="tete" aria-labelledby="offre-titre">
      <div class="container">
        <nav class="fil" aria-label="Fil d'Ariane">
          <RouterLink to="/candidats/#offres">Offres d'emploi</RouterLink>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{{ offre?.titre ?? 'Offre' }}</span>
        </nav>

        <template v-if="offre">
          <p class="tete__etiquettes">
            <span v-if="offre.domaine" class="etiquette">{{ offre.domaine }}</span>
            <span v-if="offre.contrat" class="etiquette etiquette--orange">{{ LIBELLES_CONTRAT[offre.cleContrat] ?? offre.contrat }}</span>
          </p>
          <h1 id="offre-titre">{{ offre.titre }}</h1>
          <p class="tete__infos">
            <span v-if="offre.commune"><i class="bi bi-geo-alt" aria-hidden="true"></i> {{ offre.commune }}</span>
            <span v-if="offre.dateLibelle"><i class="bi bi-calendar3" aria-hidden="true"></i> Publiée le {{ offre.dateLibelle }}</span>
            <span>Réf. {{ offre.ref }}</span>
          </p>
          <div class="tete__actions">
            <a class="btn btn-marque" href="#postuler">Postuler à cette offre</a>
            <RouterLink class="btn btn-contour-clair" to="/candidats/#offres">Toutes les offres</RouterLink>
          </div>
        </template>
        <h1 v-else id="offre-titre">{{ chargement || !introuvable ? "Chargement de l'offre…" : "Cette offre n'est plus en ligne" }}</h1>
      </div>
    </section>

    <!-- Contenu -->
    <section class="section corps-section">
      <div v-if="offre" class="container corps">
        <article class="description">
          <ImageAdaptee
            class="description__visuel"
            :nom="offre.photo"
            :alt="`Illustration : ${offre.domaine ?? 'mission'} à Mayotte`"
            sizes="(max-width: 900px) 100vw, 60vw"
          />

          <template v-if="blocs.length">
            <div v-for="(b, i) in blocs" :key="i" class="bloc">
              <h2 v-if="b.titre">{{ b.titre }}</h2>
              <p>{{ b.texte }}</p>
            </div>
          </template>
          <p v-else-if="chargement" class="attente">Chargement de la description…</p>

          <div v-if="offre.competencesRequises.length || offre.competencesAppreciees.length" class="competences">
            <h2>Compétences recherchées</h2>
            <ul v-if="offre.competencesRequises.length" class="puces" aria-label="Compétences indispensables">
              <li v-for="c in offre.competencesRequises" :key="c" class="puce puce--requise">
                <i class="bi bi-check-lg" aria-hidden="true"></i> {{ c }}
              </li>
            </ul>
            <ul v-if="offre.competencesAppreciees.length" class="puces" aria-label="Compétences appréciées">
              <li v-for="c in offre.competencesAppreciees" :key="c" class="puce">{{ c }}</li>
            </ul>
            <p class="competences__legende">
              <span class="puce puce--requise puce--mini"><i class="bi bi-check-lg" aria-hidden="true"></i></span> indispensable
              <span class="puce puce--mini"></span> appréciée
            </p>
          </div>
        </article>

        <aside class="resume" aria-labelledby="resume-titre">
          <div class="resume__carte">
            <h2 id="resume-titre">L'offre en bref</h2>
            <dl class="faits">
              <div v-for="f in faits" :key="f.libelle" class="fait">
                <dt><i class="bi" :class="f.icone" aria-hidden="true"></i> {{ f.libelle }}</dt>
                <dd>{{ f.valeur }}</dd>
              </div>
            </dl>
            <a class="btn btn-marque resume__postuler" href="#postuler">Postuler à cette offre</a>
            <p class="resume__aide">
              Une question sur cette offre ? Appelez-nous au
              <a :href="`tel:${SITE.contact.telephoneE164}`">{{ SITE.contact.telephone }}</a>
              en rappelant la référence <strong>{{ offre.ref }}</strong>.
            </p>
          </div>
        </aside>
      </div>

      <div v-else-if="introuvable" class="container introuvable">
        <p>Cette offre a peut-être été pourvue ou retirée. D'autres missions vous attendent peut-être.</p>
        <div class="introuvable__actions">
          <RouterLink class="btn btn-marque" to="/candidats/#offres">Voir les offres en ligne</RouterLink>
          <RouterLink class="btn btn-contour" to="/candidats/#candidature">Déposer mon CV</RouterLink>
        </div>
      </div>
    </section>

    <!-- Candidature : compte et candidature en un envoi, ou un clic pour un candidat connecté -->
    <CandidatFormulaire v-if="offre" :offre="offre" @connexion="(email) => fenetreConnexion?.ouvrir({ postuler: true, email })" />
    <BandeContact />
    <ConnexionFenetre ref="fenetreConnexion" />
  </div>
</template>

<style scoped>
/* En-tête turquoise nuit, comme le haut de la page Candidats */
.tete {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--turquoise-nuit);
  color: #fff;
  padding-block: clamp(28px, 4vw, 56px) clamp(40px, 6vw, 72px);
}
.tete::after {
  content: '';
  position: absolute;
  z-index: -1;
  right: -120px;
  bottom: -160px;
  width: 380px;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 48px solid rgba(234, 105, 20, .18);
}
.tete h1 { color: #fff; font-size: clamp(2rem, 4.6vw, 3.3rem); font-weight: 800; max-width: 20ch; }

.fil { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 26px; font-size: 0.95rem; color: #a9c7c9; }
.fil a { color: #dcecec; text-decoration: none; }
.fil a:hover { color: #ffc49b; text-decoration: underline; text-underline-offset: 0.2em; }
.fil [aria-current] { color: #a9c7c9; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 40ch; }

.tete__etiquettes { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.etiquette {
  padding: 4px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  font-size: 0.9rem;
  font-weight: 600;
  color: #e3f0f0;
}
.etiquette--orange { border-color: var(--orange-bouton); background: var(--orange-bouton); color: #fff; font-weight: 700; }

.tete__infos { display: flex; flex-wrap: wrap; gap: 10px 26px; margin: 18px 0 0; color: #cfe3e4; }
.tete__infos span { display: inline-flex; align-items: center; gap: 8px; }
.tete__infos i { color: #ffc49b; }
.tete__actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: clamp(26px, 3.5vw, 36px); }

/* Corps */
.corps-section { background: var(--sable); }
.corps { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: clamp(28px, 4vw, 56px); align-items: start; }

.description {
  padding: clamp(22px, 3.5vw, 40px);
  border-radius: var(--rayon-l);
  background: #fff;
  border: 1px solid #e3eeee;
}
.description__visuel :deep(img) { display: block; width: 100%; height: auto; aspect-ratio: 16 / 7; object-fit: cover; border-radius: var(--rayon-m); }
.bloc { margin-top: clamp(22px, 3vw, 30px); }
.bloc h2, .competences h2 { font-size: 1.3rem; font-weight: 700; margin-bottom: 8px; }
/* Petit trait orange devant chaque rubrique */
.bloc h2::before, .competences h2::before {
  content: '';
  display: block;
  width: 28px;
  height: 4px;
  margin-bottom: 10px;
  border-radius: 4px;
  background: var(--orange);
}
.bloc p { max-width: 68ch; margin: 0; }
.attente { margin-top: 24px; color: var(--texte-doux); }

.competences { margin-top: clamp(26px, 3.5vw, 36px); padding-top: clamp(22px, 3vw, 30px); border-top: 1px solid #e3eeee; }
.puces { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 0; padding: 0; }
.puce {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1.5px solid var(--trait);
  background: #fff;
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--turquoise-nuit);
}
.puce--requise { border-color: var(--turquoise-fonce); background: var(--turquoise-fonce); color: #fff; }
.puce--mini { padding: 0; width: 22px; height: 22px; justify-content: center; vertical-align: middle; margin-left: 10px; font-size: .8rem; }
.competences__legende { margin: 14px 0 0; color: var(--texte-doux); font-size: 0.9rem; }
.competences__legende .puce--mini:first-child { margin-left: 0; }

/* Résumé à droite, qui reste visible au défilement */
.resume { position: sticky; top: calc(var(--hauteur-entete) + 16px); }
.resume__carte {
  padding: clamp(22px, 3vw, 30px);
  border-radius: var(--rayon-l);
  background: #fff;
  border: 1px solid #e3eeee;
  border-top: 4px solid var(--orange);
  box-shadow: 0 22px 44px -32px rgba(11, 59, 64, 0.5);
}
.resume__carte h2 { font-size: 1.25rem; font-weight: 700; }
.faits { display: grid; margin: 16px 0 0; }
.fait { display: grid; gap: 2px; padding: 12px 0; border-bottom: 1px solid #edf3f3; }
.fait dt { display: flex; align-items: center; gap: 8px; color: var(--texte-doux); font-size: 0.88rem; font-weight: 600; }
.fait dt i { color: var(--turquoise-fonce); }
.fait dd { margin: 0 0 0 26px; font-weight: 700; color: var(--turquoise-nuit); }
.resume__postuler { width: 100%; justify-content: center; margin-top: 22px; }
.resume__aide { margin: 16px 0 0; color: var(--texte-doux); font-size: 0.92rem; }
.resume__aide a { font-weight: 700; white-space: nowrap; }

.introuvable { display: grid; gap: 18px; max-width: 640px; }
.introuvable p { margin: 0; }
.introuvable__actions { display: flex; flex-wrap: wrap; gap: 12px; }

@media (max-width: 900px) {
  .corps { grid-template-columns: 1fr; }
  .resume { position: static; order: -1; }
}
</style>
