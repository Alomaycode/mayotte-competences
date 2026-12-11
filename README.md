# Site ALOMAYJOB Compétences

Nouveau site de [www.alomayjobcompetences.fr](https://www.alomayjobcompetences.fr), agence d'intérim et de recrutement à Mayotte (groupe ALOMAYJOB).

- **Vue 3 + Vite**, pages **pré-rendues** avec [vite-ssg](https://github.com/antfu-collective/vite-ssg) pour le SEO
- **Bootstrap 5** (grille et utilitaires), **Bootstrap Icons**, polices auto-hébergées (Exo 2, Inter)
- Hébergement **Azure Static Web Apps**
- Données (offres…) lues dans l'**API Eureka** (dépôt Eureka-back), avec l'en-tête `X-Site: ALOMAYJOB_COMPETENCES`

## Démarrer

```bash
npm ci
npm run dev       # serveur de développement (http://localhost:5173)
npm run build     # pré-rendu de toutes les pages dans dist/
npm run preview   # sert dist/ pour vérifier le résultat final
```

Variables (fichier `.env`, voir `.env.example`) :

| Variable | Rôle |
| --- | --- |
| `VITE_API_URL` | Adresse de l'API Eureka (par défaut : production) |
| `VITE_NEWS_API` | Adresse d'aloalo-api (actualités du groupe) |
| `VITE_NEWS_LIVE` | `true` = relire les actualités dans le navigateur (domaine à autoriser dans `CORS_ORIGINS` d'aloalo-api) |
| `VITE_NOINDEX` | `true` = pages en `noindex` et `robots.txt` bloquant (utilisé par la préversion) |

## Pourquoi le pré-rendu (SEO)

Une application Vue classique envoie une page HTML vide que le JavaScript remplit ensuite : les robots qui n'exécutent pas (ou mal) le JavaScript, et les aperçus de liens sur les réseaux sociaux, ne voient rien. `vite-ssg build` exécute l'application pour chaque route au moment du build et écrit le HTML complet (textes, titres, balises meta, données structurées). Dans le navigateur, Vue reprend la main (« hydratation ») et le site reste une application Vue.

Conséquences pour le code :

- ne pas utiliser `window`, `document` ou `localStorage` en dehors de `onMounted` (ils n'existent pas pendant le build) ;
- les données qui changent souvent (offres) sont chargées dans le navigateur (`onMounted`).

## Où modifier quoi

| Besoin | Fichier |
| --- | --- |
| Nom, coordonnées, réseaux sociaux, pages et leurs titres/descriptions SEO | `src/config/site.js` |
| Balises SEO d'une page (titre, Open Graph, canonique, robots) | `src/composables/usePageSeo.js` |
| Appels à l'API Eureka | `src/services/eurekaApi.js` |
| Offres et actualités récupérées avant le build | `scripts/fetch-offres.mjs`, `scripts/fetch-actualites.mjs` → `src/data/` |
| Actualités (mise en forme, entité « ALOMAYJOB COMPETENCES ») | `src/utils/actualites.js` |
| Couleurs, typographies, boutons | `src/assets/css/theme.css` |
| Menu / pied de page | `src/components/layout/` |
| Sections de la page d'accueil | `src/components/home/` |
| sitemap.xml et robots.txt (générés au build) | `vite.config.js` (`ssgOptions.onFinished`) |
| Redirections, 404, en-têtes HTTP Azure | `public/staticwebapp.config.json` |

### Ajouter une page

1. Ajouter une entrée dans `PAGES` (`src/config/site.js`) avec `indexable: true` quand la page est prête.
2. Créer la vue dans `src/views/` et l'associer dans `src/router/routes.js`.
3. Appeler `usePageSeo('nom-de-la-page')` dans la vue.

La page est alors pré-rendue et ajoutée automatiquement au sitemap.

## Déploiement

- Push sur `connexion_api_eureka` → environnement de **préversion** Azure (`.github/workflows/azure-preversion.yml`), non indexé.
- Push sur `main` → **production** (`.github/workflows/deploy.yml`).
- Secret GitHub requis : `AZURE_STATIC_WEB_APPS_API_TOKEN`.
