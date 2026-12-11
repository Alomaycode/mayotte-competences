// =============================================================================
// Informations légales du site (mentions légales, politique de confidentialité).
// Textes de base repris du site du groupe (dépôt Alomayjob) et d'aloalo-front
// (LegalDialog.vue, branche preprod), adaptés à ce site qui recueille des CV,
// des comptes et des demandes de personnel.
//
// ⚠️ Une valeur null s'affiche « à compléter » (en orange) : à renseigner avant
//    la mise en production. La loi (LCEN, art. 6) impose notamment la forme
//    juridique, le capital, l'immatriculation et le directeur de la publication.
// =============================================================================

export const MISE_A_JOUR = '11 décembre 2026'

export const EDITEUR = {
  nom: 'Groupe ALOMAYJOB', // ⚠️ à confirmer : le groupe ou la société ALOMAYJOB Compétences ?
  formeJuridique: null, // ex. SAS
  capital: null, // ex. 10 000 €
  siret: null, // 14 chiffres
  rcs: null, // ex. RCS Mamoudzou 123 456 789
  adresse: '1 rue de la mosquée, 97600 Mamoudzou, Mayotte',
  directeurPublication: null // nom et fonction
}

export const HEBERGEUR = {
  nom: 'Microsoft Corporation (Azure Static Web Apps)',
  adresse: 'One Microsoft Way, Redmond, WA 98052-6399, États-Unis'
}

// Durée de conservation des CV et comptes candidats sans activité
// ⚠️ à valider : 2 ans après le dernier contact (recommandation CNIL pour un vivier de candidats)
export const CONSERVATION_CANDIDATS = '2 ans après votre dernier contact avec nous'
