// =============================================================================
// Secteurs d'activité : libellé, icône (Bootstrap Icons) et couleur.
// Partagé par la section « Nos secteurs » et par les cartes d'offres, pour que
// le même secteur ait toujours la même icône et la même couleur.
// Chaque secteur prend l'une des deux teintes du logo (turquoise ou orange).
//
// Les libellés de l'API (« domains » d'une offre) sont reconnus par mots-clés,
// comme dans Eureka-front (app/utils/offers.ts) : ils n'ont pas à être identiques.
// =============================================================================

export const SECTEURS = [
  { libelle: 'BTP & Travaux publics', motif: /btp|travaux|construction/i, icone: 'bi-cone-striped', teinte: 'orange' },
  { libelle: 'Éducation & Animation', motif: /éducation|education|animation/i, icone: 'bi-mortarboard', teinte: 'turquoise' },
  { libelle: 'Logistique & Transport', motif: /logistique|transport/i, icone: 'bi-truck', teinte: 'turquoise' },
  { libelle: 'Commerce & Vente', motif: /commerce|vente/i, icone: 'bi-bag', teinte: 'orange' },
  { libelle: 'Nettoyage & Entretien', motif: /nettoyage|entretien|propret/i, icone: 'bi-stars', teinte: 'turquoise' },
  { libelle: 'Restauration & Hôtellerie', motif: /restauration|hôtellerie|hotellerie/i, icone: 'bi-cup-hot', teinte: 'orange' },
  { libelle: 'Administration & RH', motif: /administra|ressources|bureau|rh\b/i, icone: 'bi-briefcase', teinte: 'turquoise' },
  { libelle: 'Agriculture & Environnement', motif: /agricult|environnement/i, icone: 'bi-tree', teinte: 'orange' }
]

// Secteur inconnu ou absent : icône générique, turquoise
const PAR_DEFAUT = { icone: 'bi-person-workspace', teinte: 'turquoise' }

/** Secteur correspondant au libellé d'un domaine renvoyé par l'API. */
export function secteurDe(domaine) {
  return SECTEURS.find((s) => domaine && s.motif.test(domaine)) || PAR_DEFAUT
}
