// =============================================================================
// Informations légales du site (mentions légales, politique de confidentialité).
// Textes de base repris du site du groupe (dépôt Alomayjob) et d'aloalo-front
// (LegalDialog.vue, branche preprod), adaptés à ce site qui recueille des CV,
// des comptes et des demandes de personnel.
//
// Forme juridique, capital, SIRET et RCS : lignes masquées tant qu'elles valent null.
// ⚠️ La loi (LCEN, art. 6) les impose pour une société : à renseigner dès que possible.
// =============================================================================

export const MISE_A_JOUR = '12 décembre 2026'

export const EDITEUR = {
  nom: 'Groupe ALOMAYJOB', // éditeur confirmé par Tiana le 12/12/2026
  formeJuridique: null, // ex. SAS
  capital: null, // ex. 10 000 €
  siret: null, // 14 chiffres
  rcs: null, // ex. RCS Mamoudzou 123 456 789
  adresse: '1 rue de la mosquée, 97600 Mamoudzou, Mayotte',
  directeurPublication: null // retiré de la page à la demande de Tiana (12/12/2026)
}

export const HEBERGEUR = {
  nom: 'Microsoft Corporation (Azure Static Web Apps)',
  adresse: 'One Microsoft Way, Redmond, WA 98052-6399, États-Unis'
}

// Durée de conservation des CV et comptes candidats sans activité
// Validé par Tiana le 11/12/2026 : 2 ans après le dernier contact (recommandation CNIL)
export const CONSERVATION_CANDIDATS = '2 ans après votre dernier contact avec nous'
