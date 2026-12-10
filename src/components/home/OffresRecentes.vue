<script setup>
// =============================================================================
// Dernières offres publiées : cartes reprises d'Eureka-front (branche preprod,
// app/components/HomeOffers.vue), aux couleurs d'ALOMAYJOB Compétences.
//
// Fonctionnement (comme sur Eureka) :
// - avant le build, scripts/fetch-offres.mjs enregistre les 3 dernières offres
//   publiées dans src/data/offres-recentes.json : elles sont écrites dans le
//   HTML pré-rendu (Google les lit, et elles s'affichent même sans API) ;
// - dans le navigateur, on relit l'API pour tenir compte d'une offre publiée
//   ou clôturée depuis le dernier déploiement ;
// - s'il n'y a aucune offre publiée, on affiche trois offres d'exemple.
//
// Sécurité : les textes de l'API sont affichés avec {{ }} (échappés par Vue),
// jamais avec v-html → pas d'injection de HTML possible.
// =============================================================================
import { ref, computed, onMounted } from 'vue'
import { getDernieresOffres } from '../../services/eurekaApi.js'
import { secteurDe } from '../../utils/secteurs.js'
import instantane from '../../data/offres-recentes.json'

const NOMBRE = 3

// Offres d'exemple, affichées tant qu'aucune offre n'est publiée dans l'API
const EXEMPLES = [
  { titre: 'Agent administratif (H/F)', lieu: 'Mamoudzou', contrat: 'Intérim', texte: 'Accueil, gestion de dossiers, saisie et classement au sein d’une structure locale.', domaine: 'Administration' },
  { titre: 'Manœuvre BTP (H/F)', lieu: 'Koungou', contrat: 'Intérim', texte: 'Aide sur chantier, manutention, préparation des matériaux et nettoyage des zones de travail.', domaine: 'BTP' },
  { titre: 'Livreur VL (H/F)', lieu: 'Petite-Terre', contrat: 'CDD', texte: 'Livraisons locales, relation clients et respect des tournées définies par l’entreprise.', domaine: 'Logistique' }
].map((o) => ({ ...o, cle: o.titre, lien: '/candidats' }))

// Offres du build ; remplacées par la réponse de l'API si elle répond
const offresApi = ref((instantane.items || []).slice(0, NOMBRE))

// Extrait : premier paragraphe de la description, coupé proprement sur un mot
function extrait(description, max = 170) {
  const premier = String(description || '').split(/\r?\n\s*\r?\n/)[0].replace(/\s+/g, ' ').trim()
  if (premier.length <= max) return premier
  return `${premier.slice(0, premier.lastIndexOf(' ', max - 5))}…`
}

// Cartes affichées : offres de l'API si disponibles, sinon les exemples
const cartes = computed(() => {
  const liste = offresApi.value.length
    ? offresApi.value.map((o) => ({
        cle: o.id,
        titre: o.title,
        lieu: o.commune || 'Mayotte',
        contrat: o.contractType || '',
        texte: extrait(o.description),
        domaine: (o.domains || [])[0] || null,
        // La fiche détaillée viendra avec la refonte de la page Offres
        lien: { path: '/offres', hash: `#offre-${o.id}` }
      }))
    : EXEMPLES
  return liste.map((carte) => ({ ...carte, secteur: secteurDe(carte.domaine) }))
})

onMounted(async () => {
  try {
    const resultat = await getDernieresOffres(NOMBRE)
    offresApi.value = (resultat?.items || []).slice(0, NOMBRE)
  } catch (erreur) {
    // API injoignable (réseau, CORS…) : on garde les offres du build
    console.warn('[Offres récentes] API indisponible :', erreur.message)
  }
})
</script>

<template>
  <section class="section" aria-labelledby="offres-titre">
    <div class="container">
      <div class="offres__tete">
        <div class="section-entete m-0">
          <p class="surtitre">Offres d’emploi récentes</p>
          <h2 id="offres-titre">Des missions près de chez vous</h2>
          <p>Les dernières missions et les derniers postes proposés par ALOMAYJOB Compétences.</p>
        </div>
        <RouterLink to="/offres" class="btn btn-contour">Voir toutes nos offres</RouterLink>
      </div>

      <ul class="offres__grille">
        <li v-for="o in cartes" :key="o.cle" class="offre" :class="`offre--${o.secteur.teinte}`">
          <!-- Visuel : l'icône du secteur sur un fond à sa couleur (décoratif, aucune image à charger) -->
          <div class="offre__visuel" aria-hidden="true">
            <span><i class="bi" :class="o.secteur.icone"></i></span>
          </div>
          <div class="offre__corps">
            <p class="offre__meta">
              <span><i class="bi bi-geo-alt" aria-hidden="true"></i> {{ o.lieu }}</span>
              <span v-if="o.contrat" class="offre__contrat">{{ o.contrat }}</span>
            </p>
            <!-- Le lien du titre couvre toute la carte (voir .offre__lien::after) : un seul arrêt au clavier par carte -->
            <h3><RouterLink class="offre__lien" :to="o.lien">{{ o.titre }}</RouterLink></h3>
            <p class="offre__texte">{{ o.texte }}</p>
            <!-- Indication visuelle seulement : le clic est porté par le lien du titre, étendu à toute la carte -->
            <span class="offre__voir" aria-hidden="true">Voir l’offre <i class="bi bi-arrow-right"></i></span>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.offres__tete {
  display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between;
  gap: 24px; margin-bottom: clamp(28px, 4vw, 48px);
}
.offres__grille {
  list-style: none; margin: 0; padding: 0;
  display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(20px, 3vw, 32px);
}

/* Couleur de la carte selon le secteur (teintes du logo) */
.offre { --couleur: var(--turquoise); --couleur-foncee: var(--turquoise-fonce); position: relative; cursor: pointer; }
.offre--orange { --couleur: var(--orange); --couleur-foncee: var(--orange-bouton); }

/* Carte entièrement cliquable : le lien du titre s'étend sur toute la carte */
.offre__lien { color: var(--encre); text-decoration: none; }
.offre__lien::after { content: ''; position: absolute; inset: 0; z-index: 1; border-radius: 28px; }
.offre__lien:focus-visible { outline: none; }
.offre:has(.offre__lien:focus-visible) { outline: 3px solid var(--orange); outline-offset: 6px; border-radius: 28px; }

/* Visuel : grande icône du secteur sur un fond à sa couleur, avec des cercles décoratifs.
   Le cadre reste fixe ; seule l'icône bouge au survol. */
.offre__visuel {
  display: grid; place-items: center; aspect-ratio: 4 / 3;
  border-radius: 28px 28px 28px 64px;
  background:
    radial-gradient(circle at 85% 20%, color-mix(in srgb, var(--couleur) 22%, transparent) 0 18%, transparent 18.5%),
    radial-gradient(circle at 12% 90%, color-mix(in srgb, var(--couleur) 14%, transparent) 0 26%, transparent 26.5%),
    color-mix(in srgb, var(--couleur) 12%, #fff);
}
.offre__visuel span {
  display: grid; place-items: center; width: 96px; height: 96px;
  border-radius: 28px 28px 28px 8px;
  background: var(--couleur); color: #fff; font-size: 46px;
  box-shadow: 0 16px 30px -14px color-mix(in srgb, var(--couleur) 80%, #000);
  transition: transform .4s cubic-bezier(.2, .7, .2, 1);
}
.offre:hover .offre__visuel span,
.offre:has(.offre__lien:focus-visible) .offre__visuel span { transform: rotate(-6deg) scale(1.05); }

/* Même repère que le menu : un petit trait turquoise sous le début du titre, qui glisse depuis la gauche.
   Dessiné en arrière-plan (et non en position absolue) : sinon la zone cliquable se limiterait au titre. */
.offre__corps { padding-top: 18px; }
.offre__corps h3 {
  font-size: 1.3rem; font-weight: 700; margin-bottom: 0;
  padding-bottom: 10px;
  background: linear-gradient(var(--turquoise), var(--turquoise)) left bottom / 0 3px no-repeat;
  transition: background-size .25s ease;
}
.offre:hover .offre__corps h3,
.offre:has(.offre__lien:focus-visible) .offre__corps h3 { background-size: 22px 3px; }

.offre__meta { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; color: var(--texte-doux); font-size: .98rem; }
.offre__contrat { padding: 2px 12px; border-radius: 999px; background: var(--orange-pale); color: var(--orange-bouton-survol); font-weight: 650; }
.offre__texte { margin: 8px 0 0; color: var(--texte-doux); line-height: 1.6; }
.offre__voir {
  display: inline-flex; gap: .4rem; align-items: center; margin-top: 14px;
  font-family: var(--police-titres); font-weight: 700; font-size: .98rem; color: var(--turquoise-fonce);
}
.offre__voir i { transition: transform .15s ease; }
.offre:hover .offre__voir { color: var(--turquoise-nuit); }
.offre:hover .offre__voir i { transform: translateX(4px); }

@media (max-width: 860px) { .offres__grille { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .offres__grille { grid-template-columns: 1fr; } }
</style>
