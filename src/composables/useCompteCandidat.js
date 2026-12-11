// =============================================================================
// Compte connecté (candidat ou entreprise) : jeton de l'API gardé dans le navigateur.
// Portage de useCandidateSession / useCompanySession (useCandidateApi.ts d'Eureka).
//
// Les comptes sont ceux de l'API Eureka, commune aux sites du groupe : un
// candidat inscrit sur l'un peut se connecter sur l'autre.
//
// La session est lue APRÈS l'affichage (onMounted) : les pages pré-rendues sont
// les mêmes pour tous les visiteurs, elles ne contiennent jamais de session.
// =============================================================================
import { ref, computed, onMounted } from 'vue'
import { CLE_JETON } from '../services/eurekaApi.js'

/** Contenu (non vérifié) d'un jeton JWT : suffisant pour l'affichage, l'API vérifie le reste. */
export function lireJeton(jeton) {
  try {
    const partie = String(jeton).split('.')[1]
    if (!partie) return null
    const octets = Uint8Array.from(atob(partie.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    const json = JSON.parse(new TextDecoder().decode(octets))
    const roles = json.role ?? json['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ?? []
    return {
      email: json.email ?? '',
      roles: Array.isArray(roles) ? roles : [roles],
      expireLe: (json.exp ?? 0) * 1000
    }
  } catch {
    return null
  }
}

// État partagé par tous les composants de la page (encart du haut, formulaire…)
const courant = ref(null)

/**
 * Session du compte connecté, filtrée sur un rôle de l'API :
 * « CANDIDATE » (page Candidats) ou « COMPANY » (page Entreprises).
 */
export function useCompte(role) {
  function rafraichir() {
    if (typeof window === 'undefined') return
    const jeton = localStorage.getItem(CLE_JETON)
    const infos = jeton ? lireJeton(jeton) : null
    if (infos && infos.expireLe > Date.now()) {
      courant.value = infos
    } else {
      if (jeton) localStorage.removeItem(CLE_JETON)
      courant.value = null
    }
  }

  function deconnexion() {
    if (typeof window !== 'undefined') localStorage.removeItem(CLE_JETON)
    courant.value = null
  }

  const jeton = () => (typeof window === 'undefined' ? null : localStorage.getItem(CLE_JETON))

  onMounted(rafraichir)

  // Seul un compte du rôle demandé compte (un compte entreprise n'a pas sa place sur la page Candidats)
  const session = computed(() => (courant.value?.roles.includes(role) ? courant.value : null))
  return { session, rafraichir, deconnexion, jeton }
}

/** Candidat connecté (page Candidats, fiches d'offre). */
export const useCompteCandidat = () => useCompte('CANDIDATE')

/** Entreprise connectée (page Entreprises). */
export const useCompteEntreprise = () => useCompte('COMPANY')
