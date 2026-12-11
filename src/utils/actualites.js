// =============================================================================
// Actualités publiées dans aloalo-api : GET {api}/actualites?limite=…&entite=…
// Portage en JavaScript de app/utils/news.ts d'Eureka-front (branche preprod).
// Partagé par la page d'accueil, la page d'une actualité et vite.config.js
// (sitemap, routes à pré-rendre) : ce fichier n'importe donc aucun composant.
// =============================================================================

/** Entité du site dans aloalo-api : seules ses actualités sont affichées. */
export const SITE_ENTITE = 'ALOMAYJOB COMPETENCES'

/** L'API renvoie au plus 12 actualités par appel. */
export const LIMITE = 12

// Nom affiché pour chaque entité du groupe ALOMAYJOB
const SOURCES = {
  EUREKA: 'EUREKA Mayotte',
  ALOMAYJOB: 'Groupe ALOMAYJOB',
  ALOALO: 'ALOALO Mayotte Compétences',
  'ALOMAYJOB COMPETENCES': 'ALOMAYJOB Compétences',
  LVD: 'LVD',
  ALOMALAVOUNI: 'ALOMALAVOUNI',
  ALOMAYTRI: 'ALOMAYTRI'
}

const formatDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** Adresse lisible : sans accents, coupée sur un mot entier. */
export function slugify(texte, max = 60) {
  const slug = texte
    .normalize('NFD')
    .replace(/\p{M}/gu, '') // retire les accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (slug.length <= max) return slug
  return slug.slice(0, slug.lastIndexOf('-', max))
}

/** Retire la mise en forme Markdown (gras, italique) saisie dans le back-office. */
function brut(texte) {
  return texte.replace(/\*\*|__/g, '').replace(/(^|[\s(«])[*_]([^*_\n]+)[*_](?=$|[\s.,;:!?)»])/g, '$1$2')
}

/**
 * Découpe le texte du back-office en blocs : paragraphes séparés par une ligne vide,
 * listes en « - », intertitres en « ## ». Un titre « # … » identique au titre n'est pas répété.
 * Les blocs sont affichés avec {{ }} (texte échappé) : aucune injection de HTML possible.
 */
function enBlocs(contenu, titre = '') {
  const blocs = []
  for (const morceau of contenu.split(/\r?\n\s*\r?\n/)) {
    const lignes = morceau.split(/\r?\n/).map((l) => brut(l.trim())).filter(Boolean)
    if (!lignes.length) continue
    const intertitre = lignes.length === 1 ? lignes[0].match(/^(#{1,6})\s+(.+)$/) : null
    if (intertitre) {
      const texte = intertitre[2].trim()
      if (intertitre[1] === '#' && !blocs.length && texte === titre) continue
      blocs.push({ type: 'h', texte })
    } else if (lignes.every((l) => /^[-•]\s+/.test(l))) {
      blocs.push({ type: 'ul', elements: lignes.map((l) => l.replace(/^[-•]\s+/, '')) })
    } else {
      blocs.push({ type: 'p', texte: lignes.join('\n') })
    }
  }
  return blocs
}

/** Résumé : début du premier vrai paragraphe (pas une accroche courte), coupé sur un mot. */
function resume(blocs, max = 190) {
  const paragraphes = blocs.filter((b) => b.type === 'p').map((b) => (b.texte ?? '').replace(/\s+/g, ' '))
  const premier = paragraphes.find((t) => t.length >= 100) ?? paragraphes[0] ?? ''
  if (premier.length <= max) return premier
  return premier.slice(0, premier.lastIndexOf(' ', max)).replace(/[\s,;:.–-]+$/, '') + '…'
}

export function normaliserActualite(brute) {
  const titre = (brute.titre ?? '').trim()
  const entite = brute.entite ?? 'ALOMAYJOB'
  const blocs = enBlocs(brute.contenu ?? '', titre)
  const date = brute.date_publication ? String(brute.date_publication).slice(0, 10) : null
  const images = [...(brute.images ?? [])]
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
    .map((i) => ({ url: i.url, alt: i.texte_alternatif ?? '' }))
  const slug = `${brute.id_actualite}-${slugify(titre)}`

  return {
    id: brute.id_actualite,
    slug,
    chemin: `/actualites/${slug}/`,
    titre,
    entite,
    source: SOURCES[entite] ?? entite,
    estDuSite: entite === SITE_ENTITE,
    date,
    dateLibelle: date ? formatDate.format(new Date(`${date}T00:00:00Z`)) : '',
    resume: resume(blocs),
    blocs,
    images,
    image: images[0] ?? null
  }
}

/** Actualités à afficher : uniquement celles du site, de la plus récente à la plus ancienne. */
export function construireActualites(brutes) {
  const parId = new Map()
  for (const b of brutes) parId.set(b.id_actualite, b)
  return [...parId.values()]
    .map(normaliserActualite)
    .filter((n) => n.titre && n.estDuSite)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.id - a.id)
}

/** Lecture directe de l'API (option « actualités en direct » dans le navigateur). */
export async function chargerActualites(api, delaiMs = 8000) {
  const reponse = await fetch(`${api.replace(/\/+$/, '')}/actualites?limite=${LIMITE}&entite=${encodeURIComponent(SITE_ENTITE)}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(delaiMs)
  })
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`)
  const items = await reponse.json()
  if (!Array.isArray(items)) throw new Error('réponse inattendue')
  return construireActualites(items)
}
