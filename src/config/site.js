// =============================================================================
// Informations générales du site : une seule source de vérité.
// Utilisées par le menu, le pied de page, les balises SEO et les données
// structurées (JSON-LD). Modifier ici plutôt que dans chaque composant.
//
// ⚠️ Ce fichier est importé AUSSI par vite.config.js (génération du sitemap) :
//    il ne doit importer ni composant .vue ni image.
// =============================================================================

export const SITE = {
  nom: 'ALOMAYJOB Compétences',
  slogan: "Agence d'intérim et de recrutement à Mayotte",
  // Adresse de production, sans barre oblique finale (sert aux URL canoniques)
  url: 'https://www.alomayjobcompetences.fr',
  langue: 'fr-FR',
  groupe: { nom: 'Groupe ALOMAYJOB', url: 'https://www.alomayjob.com' },
  contact: {
    email: 'contact@alomayjob.com',
    telephone: '+262 6 39 61 38 39',
    // Format international sans espace, pour les liens tel: et le JSON-LD
    telephoneE164: '+262639613839',
    region: 'Mayotte',
    codePostal: '976'
  },
  reseaux: {
    // À compléter avec les vraies adresses des pages (laisser vide pour masquer)
    linkedin: '',
    facebook: ''
  },
  // Image utilisée quand un réseau social affiche un aperçu du lien (1200×630)
  imagePartage: '/img/og-alomayjob-competences.jpg'
}

// -----------------------------------------------------------------------------
// Pages du site et leurs informations SEO.
// - indexable : false → balise « noindex » et page absente du sitemap
//   (utile pour les pages encore en préparation).
// - priority / changefreq : indications pour le sitemap.
// -----------------------------------------------------------------------------
export const PAGES = [
  {
    path: '/',
    name: 'accueil',
    titre: "ALOMAYJOB Compétences | Agence d'intérim et recrutement à Mayotte",
    description:
      "Agence d'intérim, d'insertion et de recrutement à Mayotte : missions en BTP, logistique, services, environnement. Candidats et entreprises, trouvez la bonne compétence.",
    indexable: true,
    priority: '1.0',
    changefreq: 'weekly'
  },
  {
    path: '/candidats',
    name: 'candidats',
    titre: "Offres d'emploi à Mayotte : intérim, CDD, CDI | ALOMAYJOB Compétences",
    description:
      "Trouvez une mission en intérim, CDD ou CDI à Mayotte avec ALOMAYJOB Compétences. Consultez les offres d'emploi locales et déposez votre CV en ligne gratuitement.",
    indexable: true,
    priority: '0.9',
    changefreq: 'daily'
  },
  {
    path: '/entreprises',
    name: 'entreprises',
    titre: 'Entreprises : intérim, recrutement et insertion à Mayotte | ALOMAYJOB Compétences',
    description:
      "ALOMAYJOB Compétences accompagne les entreprises de Mayotte : mise à disposition de personnel en intérim, recrutement CDD et CDI, insertion et gestion administrative.",
    indexable: true,
    priority: '0.9',
    changefreq: 'monthly'
  },
  {
    path: '/contact',
    name: 'contact',
    titre: 'Contact | ALOMAYJOB Compétences',
    description: "Contactez l'agence ALOMAYJOB Compétences à Mayotte.",
    indexable: false
  },
  {
    path: '/mentions-legales',
    name: 'mentions-legales',
    titre: 'Mentions légales | ALOMAYJOB Compétences',
    description: 'Mentions légales du site ALOMAYJOB Compétences.',
    indexable: false
  },
  {
    path: '/confidentialite',
    name: 'confidentialite',
    titre: 'Politique de confidentialité | ALOMAYJOB Compétences',
    description: 'Comment ALOMAYJOB Compétences protège vos données personnelles (RGPD).',
    indexable: false
  }
]

/** Construit l'URL absolue et canonique d'un chemin (« /candidats » → « https://…/candidats/ »). */
export function urlAbsolue(path) {
  // Sur Azure Static Web Apps (trailingSlash « auto »), les pages pré-rendues
  // sont des dossiers : l'adresse définitive se termine par « / ».
  const chemin = path === '/' ? '/' : `${path.replace(/\/$/, '')}/`
  return `${SITE.url}${chemin}`
}
