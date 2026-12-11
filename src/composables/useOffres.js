// =============================================================================
// Offres d'emploi publiées dans l'API Eureka.
// Portage de app/composables/useOffers.ts d'Eureka-front (branche preprod).
//
// - Avant le build, scripts/fetch-offres.mjs enregistre toutes les offres dans
//   src/data/offres.json : elles sont écrites dans le HTML (Google les lit) et
//   chaque offre a sa page.
// - À l'ouverture de la page, le navigateur relit la liste : une offre publiée
//   ou clôturée depuis le dernier build est prise en compte tout de suite.
// =============================================================================
import { ref, onMounted } from 'vue'
import instantane from '../data/offres.json'
import { construireOffre, construireOffres } from '../utils/offres.js'
import { getOffre, getOffres } from '../services/eurekaApi.js'

// État partagé : la liste n'est relue qu'une fois par visite, même si plusieurs
// composants (liste, formulaire, fiche) l'utilisent.
const offres = ref(construireOffres(instantane.items))
let relue = false

// Offre choisie avec « Postuler » dans la liste, ou arrivée avec ?offre={id}
const offreChoisie = ref(null)

export function useOffres() {
  onMounted(async () => {
    if (relue) return
    relue = true
    let inconnues = []
    try {
      const resultat = await getOffres(100)
      if (!Array.isArray(resultat?.items)) return
      // La liste donne la description à jour mais pas les compétences : celles-ci viennent du build.
      const connues = new Map(offres.value.map((o) => [o.id, o]))
      offres.value = construireOffres(resultat.items).map((fraiche) => {
        const avant = connues.get(fraiche.id)
        if (!avant) return fraiche
        const texte = fraiche.paragraphes.length ? fraiche : avant
        return {
          ...fraiche,
          paragraphes: texte.paragraphes,
          extrait: texte.extrait,
          competencesRequises: avant.competencesRequises,
          competencesAppreciees: avant.competencesAppreciees
        }
      })
      inconnues = offres.value.filter((o) => !connues.has(o.id) || !o.paragraphes.length)
    } catch {
      // API injoignable (réseau, CORS…) : on garde les offres du build
      return
    }

    // Offres publiées depuis le build : on lit leur fiche (compétences, description).
    const details = await Promise.all(inconnues.slice(0, 12).map((o) => getOffre(o.id).catch(() => null)))
    const parId = new Map(details.filter(Boolean).map(construireOffre).map((o) => [o.id, o]))
    if (parId.size) offres.value = offres.value.map((o) => parId.get(o.id) ?? o)
  })

  return { offres, offreChoisie }
}
