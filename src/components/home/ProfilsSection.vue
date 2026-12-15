<script setup>
// « Qui sommes-nous ? » : présentation courte + ce que l'agence apporte à
// chaque public (candidats, entreprises). Textes repris du site actuel.
// Photo fournie par Tiana (800 × 450) : WebP par défaut, JPG de secours
import webp640 from '../../assets/img/accueil/qui-sommes-nous-640.webp'
import webp800 from '../../assets/img/accueil/qui-sommes-nous-800.webp'
import jpg640 from '../../assets/img/accueil/qui-sommes-nous-640.jpg'
import jpg800 from '../../assets/img/accueil/qui-sommes-nous-800.jpg'

const profils = [
  {
    titre: 'Pour les candidats',
    icone: 'bi-person-badge',
    couleur: '',
    points: ["Missions d'intérim, CDD et CDI", 'Accompagnement dans votre recherche d’emploi', 'Accès à des offres locales variées'],
    lien: { to: '/candidats', libelle: 'Espace candidats' }
  },
  {
    titre: 'Pour les entreprises',
    icone: 'bi-building',
    couleur: 'orange',
    points: ['Réponse rapide à vos besoins en personnel', 'Présélection et suivi des candidats', 'Gestion administrative simplifiée'],
    lien: { to: '/entreprises', libelle: 'Espace entreprises' }
  }
]
</script>

<template>
  <section class="section" aria-labelledby="qui-titre">
    <div class="container">
      <div class="row gy-5 gx-lg-5 align-items-center">
        <div class="col-lg-6">
          <p class="surtitre">Qui sommes-nous ?</p>
          <h2 id="qui-titre" class="qui__titre">Votre partenaire emploi de proximité</h2>
          <p class="qui__texte">
            Basée à Mayotte, ALOMAYJOB Compétences accompagne les entreprises et les candidats dans leurs
            recrutements, leurs missions d’intérim et leurs besoins en renfort d’équipe.
          </p>
          <p class="qui__texte">
            Nous connaissons le marché de l’emploi mahorais, ses réalités et ses enjeux : nous sélectionnons des
            profils sérieux et motivés, et proposons aux candidats des missions adaptées à leurs compétences et à
            leurs projets.
          </p>
        </div>
        <div class="col-lg-6">
          <figure class="qui__photo">
            <picture>
              <source type="image/webp" :srcset="`${webp640} 640w, ${webp800} 800w`" sizes="(min-width: 992px) 50vw, 100vw" />
              <img
                :src="jpg800"
                :srcset="`${jpg640} 640w, ${jpg800} 800w`"
                sizes="(min-width: 992px) 50vw, 100vw"
                alt="Un conseiller d'ALOMAYJOB Compétences accompagne deux candidats lors d'un rendez-vous à l'agence"
                width="800" height="450" loading="lazy" decoding="async"
              />
            </picture>
            <figcaption class="qui__badge">
              <i class="bi bi-geo-alt-fill" aria-hidden="true"></i>
              <span><strong>Expertise du territoire</strong> Une équipe basée à Mayotte</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <div class="row g-4 mt-4">
        <div v-for="profil in profils" :key="profil.titre" class="col-md-6">
          <article class="carte-profil" :class="profil.couleur">
            <div class="d-flex align-items-center gap-3 mb-3">
              <span class="pastille-icone" :class="profil.couleur"><i class="bi" :class="profil.icone" aria-hidden="true"></i></span>
              <h3 class="h4 m-0">{{ profil.titre }}</h3>
            </div>
            <ul class="carte-profil__liste">
              <li v-for="point in profil.points" :key="point"><i class="bi bi-check2-circle" aria-hidden="true"></i>{{ point }}</li>
            </ul>
            <RouterLink :to="profil.lien.to" class="carte-profil__lien">
              {{ profil.lien.libelle }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </RouterLink>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.qui__titre { font-size: clamp(1.8rem, 3.4vw, 2.6rem); font-weight: 800; margin-bottom: 1.2rem; }
.qui__texte { font-size: 1.06rem; line-height: 1.75; color: var(--texte-doux); }

.qui__photo { position: relative; margin: 0; }
.qui__photo img { width: 100%; height: auto; border-radius: var(--rayon-l); box-shadow: var(--ombre-m); aspect-ratio: 16 / 9; object-fit: cover; }
.qui__photo::before {
  /* bloc décoratif décalé, aux couleurs du logo */
  content: ''; position: absolute; inset: 18px -14px -14px 18px; z-index: -1; border-radius: var(--rayon-l);
  background: linear-gradient(135deg, var(--turquoise), var(--orange));
  opacity: .9;
}
.qui__badge {
  position: absolute; left: -12px; bottom: 22px; display: flex; gap: .7rem; align-items: center;
  background: #fff; border-radius: var(--rayon-m); padding: .8rem 1.1rem; box-shadow: var(--ombre-m); font-size: .9rem; color: var(--texte-doux);
}
.qui__badge i { color: var(--orange); font-size: 1.4rem; }
.qui__badge strong { display: block; color: var(--encre); }

.carte-profil {
  height: 100%; display: flex; flex-direction: column;
  padding: 2rem; border-radius: var(--rayon-l); background: #fff;
  border: 1px solid var(--bordure); border-top: 5px solid var(--turquoise);
  box-shadow: var(--ombre-s); transition: transform .2s ease, box-shadow .2s ease;
}
.carte-profil.orange { border-top-color: var(--orange); }
.carte-profil:hover { transform: translateY(-4px); box-shadow: var(--ombre-m); }
.carte-profil__liste { list-style: none; padding: 0; margin: 0 0 1.5rem; display: grid; gap: .65rem; }
.carte-profil__liste li { display: flex; gap: .6rem; align-items: baseline; }
.carte-profil__liste i { color: var(--turquoise-fonce); }
.carte-profil.orange .carte-profil__liste i { color: var(--orange-bouton); }
.carte-profil__lien { margin-top: auto; font-weight: 700; text-decoration: none; display: inline-flex; gap: .4rem; align-items: center; }
.carte-profil__lien:hover i { transform: translateX(4px); }
.carte-profil__lien i { transition: transform .15s ease; }

@media (max-width: 575.98px) { .qui__badge { left: 12px; } .qui__photo::before { inset: 12px -8px -8px 12px; } }
</style>
