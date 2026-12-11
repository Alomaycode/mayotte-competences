<script setup>
// Pied de page : présentation, navigation, coordonnées, groupe et mentions.
import { RouterLink } from 'vue-router'
import logo from '../../assets/img/logo-alomayjob-competences.webp'
import { SITE } from '../../config/site.js'

// Année calculée au build ET dans le navigateur : identique dans les deux cas
// sauf la nuit du 31 décembre, sans conséquence.
const annee = new Date().getFullYear()
</script>

<template>
  <footer class="pied">
    <!-- Liseré aux deux couleurs du logo -->
    <div class="pied__lisere" aria-hidden="true"></div>

    <div class="container">
      <div class="row gy-5 gx-lg-5 pied__grille">
        <div class="col-lg-4">
          <RouterLink to="/" class="pied__logo" :aria-label="`${SITE.nom}, accueil`">
            <img :src="logo" :alt="`Logo ${SITE.nom}`" width="480" height="197" loading="lazy" />
          </RouterLink>
          <p class="pied__texte">
            {{ SITE.nom }}, filiale du {{ SITE.groupe.nom }} : solutions pour l'emploi, l'insertion,
            l'intérim et le recrutement à Mayotte.
          </p>
        </div>

        <nav class="col-sm-6 col-lg-2" aria-label="Navigation du pied de page">
          <h2 class="pied__titre">Navigation</h2>
          <ul class="pied__liste">
            <li><RouterLink to="/candidats/#offres">Offres d'emploi</RouterLink></li>
            <li><RouterLink to="/candidats">Candidats</RouterLink></li>
            <li><RouterLink to="/entreprises">Entreprises</RouterLink></li>
            <li><RouterLink to="/contact">Contact</RouterLink></li>
          </ul>
        </nav>

        <div class="col-sm-6 col-lg-3">
          <h2 class="pied__titre">Contact</h2>
          <ul class="pied__liste pied__liste--icones">
            <li><i class="bi bi-envelope" aria-hidden="true"></i><a :href="`mailto:${SITE.contact.email}`">{{ SITE.contact.email }}</a></li>
            <li><i class="bi bi-telephone" aria-hidden="true"></i><a :href="`tel:${SITE.contact.telephoneE164}`">{{ SITE.contact.telephone }}</a></li>
            <li><i class="bi bi-geo-alt" aria-hidden="true"></i><span>{{ SITE.contact.region }} ({{ SITE.contact.codePostal }})</span></li>
          </ul>
        </div>

        <div class="col-lg-3">
          <h2 class="pied__titre">Le groupe</h2>
          <a class="pied__groupe" :href="SITE.groupe.url" target="_blank" rel="noopener">
            {{ SITE.groupe.nom }} <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>
            <span class="visually-hidden">(nouvel onglet)</span>
          </a>
          <div v-if="SITE.reseaux.linkedin || SITE.reseaux.facebook" class="pied__reseaux">
            <a v-if="SITE.reseaux.linkedin" :href="SITE.reseaux.linkedin" target="_blank" rel="noopener" aria-label="LinkedIn (nouvel onglet)"><i class="bi bi-linkedin" aria-hidden="true"></i></a>
            <a v-if="SITE.reseaux.facebook" :href="SITE.reseaux.facebook" target="_blank" rel="noopener" aria-label="Facebook (nouvel onglet)"><i class="bi bi-facebook" aria-hidden="true"></i></a>
          </div>
        </div>
      </div>

      <div class="pied__bas">
        <p>© {{ annee }} {{ SITE.nom }}. Tous droits réservés.</p>
        <p>
          <RouterLink to="/mentions-legales">Mentions légales</RouterLink>
          <span aria-hidden="true"> · </span>
          <RouterLink to="/confidentialite">Politique de confidentialité</RouterLink>
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.pied { background: var(--turquoise-nuit); color: rgba(255, 255, 255, .78); }
.pied__lisere { height: 6px; background: linear-gradient(90deg, var(--turquoise) 0 62%, var(--orange) 62% 100%); }
.pied__grille { padding-block: 4rem 2.5rem; }

.pied__logo { display: inline-block; background: #fff; border-radius: var(--rayon-m); padding: .7rem 1rem; }
.pied__logo img { height: 52px; width: auto; display: block; }
.pied__texte { margin-top: 1.2rem; max-width: 34ch; line-height: 1.65; }

.pied__titre { font-size: .9rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #fff; margin-bottom: 1.1rem; }
.pied__liste { list-style: none; padding: 0; margin: 0; display: grid; gap: .7rem; }
.pied__liste--icones li { display: flex; gap: .6rem; align-items: baseline; overflow-wrap: anywhere; }
.pied__liste i { color: var(--turquoise); }
.pied a { color: rgba(255, 255, 255, .85); text-decoration: none; }
.pied a:hover { color: #fff; text-decoration: underline; text-underline-offset: 3px; }

.pied__groupe { font-weight: 600; display: inline-flex; gap: .4rem; align-items: center; }
.pied__reseaux { display: flex; gap: .6rem; margin-top: 1rem; }
.pied__reseaux a { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: rgba(255, 255, 255, .1); font-size: 1.1rem; }

.pied__bas {
  display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem 2rem;
  padding-block: 1.4rem; border-top: 1px solid rgba(255, 255, 255, .14); font-size: .9rem;
}
.pied__bas p { margin: 0; }
</style>
