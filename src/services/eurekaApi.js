// =============================================================================
// Client de l'API Eureka (dépôt Eureka-back), partagée par les sites du groupe.
// Portage de app/composables/useCandidateApi.ts d'Eureka-front (preprod).
//
// - Chaque appel envoie l'en-tête « X-Site: ALOMAYJOB_COMPETENCES » : l'API
//   enregistre ainsi qu'une inscription ou une candidature vient de ce site.
// - L'adresse de l'API vient de VITE_API_URL (fichier .env), avec la valeur de
//   production par défaut.
// - Aucun secret ici : ce fichier est livré tel quel au navigateur. Le seul
//   jeton manipulé est celui du candidat connecté (voir useCompteCandidat.js).
// =============================================================================

const API_URL = (import.meta.env.VITE_API_URL || 'https://eureka-api-ehbed6ggg2d4c7gv.spaincentral-01.azurewebsites.net').replace(/\/$/, '')
const BASE = `${API_URL}/api`
const SITE_CODE = 'ALOMAYJOB_COMPETENCES'
const DELAI_MAX_MS = 8000

// Clé du jeton de connexion dans le navigateur (localStorage)
export const CLE_JETON = 'auth_token'

/** Erreur renvoyée par l'API, avec son statut HTTP et son code (ex. « already_applied »). */
export class ErreurApi extends Error {
  constructor(message, statut, code) {
    super(message)
    this.statut = statut
    this.code = code
  }
}

/** Lit le message d'erreur de l'API (JSON { code, message, errors } ou texte brut). */
async function versErreur(reponse) {
  const brut = await reponse.text()
  try {
    const donnees = JSON.parse(brut)
    let message = donnees?.message || donnees?.error || donnees?.title || `Erreur ${reponse.status}`
    if (donnees?.errors && typeof donnees.errors === 'object') {
      const details = Object.entries(donnees.errors)
        .filter(([cle]) => cle !== 'applicationId')
        .flatMap(([, v]) => v)
        .filter(Boolean)
      if (details.length) message += ` (${details.join(' ')})`
    }
    return new ErreurApi(message, reponse.status, donnees?.code)
  } catch {
    return new ErreurApi(brut || `Erreur ${reponse.status}`, reponse.status)
  }
}

/** Appel GET public, avec délai maximal pour ne pas bloquer l'affichage. */
async function get(chemin, params = {}) {
  const url = new URL(`${BASE}${chemin}`)
  // URLSearchParams encode les valeurs : pas d'injection possible dans l'URL
  for (const [cle, valeur] of Object.entries(params)) {
    if (valeur !== undefined && valeur !== null && valeur !== '') url.searchParams.set(cle, valeur)
  }
  const reponse = await fetch(url, {
    headers: { Accept: 'application/json', 'X-Site': SITE_CODE },
    signal: AbortSignal.timeout(DELAI_MAX_MS)
  })
  if (reponse.status === 404) return null
  if (!reponse.ok) throw await versErreur(reponse)
  return reponse.json()
}

/** Offres publiées (les plus récentes d'abord) : { items, page, pageSize, total }. */
export function getOffres(taillePage = 100) {
  return get('/offers', { page: 1, pageSize: taillePage })
}

/** Fiche complète d'une offre (description, compétences), ou null si elle n'existe plus. */
export function getOffre(id) {
  return get(`/offers/${encodeURIComponent(id)}`)
}

/** Référentiels publics (communes, domaines, compétences). */
export function getReferentiel(nom) {
  return get(`/referentials/${nom}`)
}

/** Envoi d'un formulaire (multipart ou JSON) vers l'API. */
async function envoyer(chemin, { corps, jeton, methode = 'POST' } = {}) {
  const entetes = { 'X-Site': SITE_CODE, Accept: 'application/json' }
  let body = corps
  // FormData : pas d'en-tête Content-Type, le navigateur pose lui-même la frontière du multipart
  if (!(corps instanceof FormData)) {
    entetes['Content-Type'] = 'application/json'
    body = JSON.stringify(corps ?? {})
  }
  if (jeton) entetes.Authorization = `Bearer ${jeton}`
  const reponse = await fetch(`${BASE}${chemin}`, { method: methode, headers: entetes, body })
  if (!reponse.ok) throw await versErreur(reponse)
  return reponse.json().catch(() => null)
}

/** Inscription d'un candidat (dépôt de CV sans offre). */
export const inscrireCandidat = (formulaire) => envoyer('/candidates/register', { corps: formulaire })

/** Visiteur : création du compte (identité, CV) et candidature à l'offre, en un seul envoi. */
export const postulerVisiteur = (idOffre, formulaire) =>
  envoyer(`/offers/${encodeURIComponent(idOffre)}/apply`, { corps: formulaire })

/** Candidat connecté : candidature avec son CV par défaut et un message facultatif. */
export const postulerConnecte = (idOffre, message, jeton) =>
  envoyer(`/offers/${encodeURIComponent(idOffre)}/applications`, { corps: { message: message.trim() || null }, jeton })

/** Création d'un compte entreprise (première demande de personnel). */
export const inscrireEntreprise = (donnees) => envoyer('/companies/register', { corps: donnees })

/** Entreprise connectée : dépôt d'un besoin de personnel. */
export const deposerBesoin = (besoin, jeton) => envoyer('/me/needs', { corps: besoin, jeton })

/** Entreprise connectée : joint un fichier (fiche de poste…) à un besoin qu'elle vient de déposer. */
export function joindreFichierBesoin(idBesoin, fichier, jeton) {
  const formulaire = new FormData()
  formulaire.append('file', fichier)
  return envoyer(`/me/needs/${encodeURIComponent(idBesoin)}/documents`, { corps: formulaire, jeton })
}

/**
 * Entreprise connectée : change l'adresse de connexion (mot de passe actuel exigé).
 * Renvoie un nouveau jeton, l'ancien portant encore l'ancienne adresse.
 */
export async function changerAdresseConnexion(email, motDePasse, jeton) {
  const donnees = await envoyer('/me/company/login-email', { methode: 'PUT', corps: { email, password: motDePasse }, jeton })
  return donnees.accessToken
}

/** Connexion : renvoie le jeton de l'API. */
export async function connexion(email, motDePasse) {
  const donnees = await envoyer('/auth/login', { corps: { email, password: motDePasse } })
  return donnees?.token || donnees?.accessToken || donnees?.jwt || null
}
