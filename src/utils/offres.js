// =============================================================================
// Offres d'emploi publiées dans l'API Eureka : mise en forme pour le site.
// Portage en JavaScript de app/utils/offers.ts d'Eureka-front (branche preprod).
//
// ⚠️ Ce fichier est importé AUSSI par vite.config.js (pages à pré-rendre,
//    sitemap) : il ne doit importer ni composant .vue ni image.
// =============================================================================

const GUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Adresse lisible : sans accents ni ligatures (œ → oe), coupée sur un mot. */
export function slugOffre(texte, max = 60) {
  const slug = String(texte || '')
    .replace(/œ/g, 'oe').replace(/Œ/g, 'Oe').replace(/æ/g, 'ae').replace(/Æ/g, 'Ae')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\(h\/f\)|\(f\/h\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (slug.length <= max) return slug
  return slug.slice(0, slug.lastIndexOf('-', max))
}

/** Identifiant de l'offre à partir du dernier segment de son adresse. */
export function idDepuisSlug(slug) {
  return String(slug || '').match(GUID)?.[0]?.toLowerCase() ?? null
}

/** Clé du contrat pour le filtre : interim, cdd, cdi, autre. */
export function cleContrat(contrat) {
  const c = String(contrat || '').toLowerCase()
  if (c.includes('intérim') || c.includes('interim')) return 'interim'
  if (c.includes('cdd')) return 'cdd'
  if (c.includes('cdi')) return 'cdi'
  return 'autre'
}

export const LIBELLES_CONTRAT = { interim: 'Intérim', cdd: 'CDD', cdi: 'CDI' }

// Photo d'illustration de la fiche selon le secteur (public/img/photos/{nom}-{largeur}.webp|jpg)
const PHOTOS = [
  [/btp|travaux|construction/i, 'manoeuvre_BTP'],
  [/logistique|transport/i, 'chauffeur_livreur'],
  [/administration|ressources humaines|bureau/i, 'assistant_administratif']
]
export const photoSecteur = (domaine) => PHOTOS.find(([re]) => domaine && re.test(domaine))?.[1] ?? 'matching_emploi'

const formatDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Indian/Mayotte' })
// L'API renvoie des dates UTC parfois sans « Z » : on l'ajoute pour éviter un décalage
export const dateUtc = (texte) => new Date(String(texte).replace(/Z?$/, 'Z'))

/** Offre de l'API → objet prêt à afficher. */
export function construireOffre(brute) {
  const paragraphes = String(brute.description ?? '')
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, ' ').trim())
    .filter(Boolean)
  const premier = paragraphes[0] ?? ''
  const extrait = premier.length > 170 ? `${premier.slice(0, premier.lastIndexOf(' ', 165))}…` : premier
  const domaine = brute.domains?.[0] ?? null
  const id = String(brute.id).toLowerCase()
  const slug = slugOffre(brute.title) || 'offre'
  return {
    id,
    // Référence courte affichée aux candidats et rappelée au téléphone
    ref: id.slice(-8).toUpperCase(),
    titre: brute.title,
    slug,
    chemin: `/offres/${slug}-${id}/`,
    contrat: brute.contractType ?? null,
    cleContrat: cleContrat(brute.contractType),
    commune: brute.commune ?? null,
    postes: brute.headcount ?? 1,
    horaires: brute.workingHours ?? null,
    salaire: brute.salaryRange ?? null,
    publieeLe: brute.publishedAt ?? null,
    dateLibelle: brute.publishedAt ? formatDate.format(dateUtc(brute.publishedAt)) : null,
    domaine,
    paragraphes,
    extrait,
    competencesRequises: (brute.skills ?? []).filter((s) => s.isRequired).map((s) => s.label),
    competencesAppreciees: (brute.skills ?? []).filter((s) => !s.isRequired).map((s) => s.label),
    photo: photoSecteur(domaine)
  }
}

/** Les offres les plus récentes d'abord. */
export function construireOffres(brutes) {
  return (brutes ?? [])
    .map(construireOffre)
    .sort((a, b) => String(b.publieeLe ?? '').localeCompare(String(a.publieeLe ?? '')))
}
