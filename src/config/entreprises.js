// =============================================================================
// Contenus de la page Entreprises, réunis ici pour être modifiés sans toucher
// aux composants. Repris de businessServices / businessSteps (app/data/site.ts
// d'Eureka preprod), textes identiques à ceux du site actuel d'ALOMAYJOB.
// icone = classe Bootstrap Icons ; image = photo de public/img/photos/.
// =============================================================================

export const SERVICES = [
  {
    titre: 'Mise à disposition de personnel',
    etiquette: 'Intérim',
    icone: 'bi-lightning-charge',
    texte: 'Un besoin urgent ou ponctuel ? Nous mobilisons rapidement des collaborateurs opérationnels.'
  },
  {
    titre: 'Recrutement CDD et CDI',
    etiquette: 'Recrutement',
    icone: 'bi-person-check',
    texte: 'Recherche ciblée, présélection et évaluation : nous sécurisons vos recrutements durables.'
  },
  {
    titre: 'Insertion professionnelle',
    etiquette: 'IAE',
    icone: 'bi-flower2',
    texte: "Profitez des dispositifs d'insertion et d'un accompagnement social adapté pour renforcer vos équipes."
  },
  {
    titre: 'Gestion administrative et paie',
    etiquette: 'Administratif',
    icone: 'bi-folder2-open',
    texte: 'Contrats, déclarations, paies et suivi administratif : nous nous en chargeons.'
  },
  {
    titre: 'Conseil RH personnalisé',
    etiquette: 'Conseil',
    icone: 'bi-lightbulb',
    texte: 'Analyse de vos besoins, organisation RH et conseils sur le droit du travail à Mayotte.'
  },
  {
    titre: 'Accompagnement sur mesure',
    etiquette: 'Sur mesure',
    icone: 'bi-sliders',
    texte: 'Des solutions adaptées à votre secteur : BTP, administration, commerce, logistique, propreté…'
  }
]

export const ETAPES_ENTREPRISE = [
  {
    titre: 'Vous exprimez votre besoin',
    texte: 'Poste recherché, durée, compétences, horaires : un conseiller fait le point avec vous.',
    image: 'expression_besoin',
    alt: "Une dirigeante explique son besoin de personnel à une conseillère d'ALOMAYJOB Compétences"
  },
  {
    titre: 'Nous sélectionnons les profils',
    texte: 'Présélection, vérification et évaluation selon votre secteur et vos exigences.',
    image: 'selection_profil',
    alt: 'Une recruteuse étudie des CV pour présélectionner des candidats'
  },
  {
    titre: 'Le personnel démarre',
    texte: 'Démarrage rapide de la mission ou intégration encadrée pour un recrutement durable.',
    image: 'mise_disposition_recrutement',
    alt: 'Poignée de main entre une nouvelle recrue et son employeur'
  },
  {
    titre: 'Suivi et accompagnement',
    texte: 'Un interlocuteur unique suit la qualité de la mission tout au long de la collaboration.',
    image: 'accompagnement',
    alt: "Un conseiller d'ALOMAYJOB Compétences fait un point de suivi avec une entreprise"
  }
]
