<script setup>
// Secteurs d'activité. Les icônes Bootstrap Icons remplacent les émojis du site
// actuel : rendu identique sur tous les appareils, couleurs du logo.
const secteurs = [
  { libelle: 'BTP & Travaux publics', icone: 'bi-cone-striped' },
  { libelle: 'Éducation & Animation', icone: 'bi-mortarboard' },
  { libelle: 'Logistique & Transport', icone: 'bi-truck' },
  { libelle: 'Commerce & Vente', icone: 'bi-bag' },
  { libelle: 'Nettoyage & Entretien', icone: 'bi-stars' },
  { libelle: 'Restauration & Hôtellerie', icone: 'bi-cup-hot' },
  { libelle: 'Administration & RH', icone: 'bi-briefcase' },
  { libelle: 'Agriculture & Environnement', icone: 'bi-tree' }
]
</script>

<template>
  <section class="section section-pale" aria-labelledby="secteurs-titre">
    <div class="container">
      <div class="section-entete centre">
        <p class="surtitre">Nos secteurs d’activité</p>
        <h2 id="secteurs-titre">Des compétences pour chaque métier</h2>
        <p>ALOMAYJOB Compétences intervient dans plusieurs domaines pour répondre aux besoins des entreprises et aux compétences des candidats.</p>
      </div>

      <ul class="secteurs">
        <li v-for="(secteur, i) in secteurs" :key="secteur.libelle" class="secteur">
          <span class="pastille-icone" :class="{ orange: i % 2 === 1 }"><i class="bi" :class="secteur.icone" aria-hidden="true"></i></span>
          <span class="secteur__nom">{{ secteur.libelle }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.secteurs { list-style: none; margin: 0; padding: 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); }
.secteur {
  display: flex; align-items: center; gap: 1rem; padding: 1.1rem 1.2rem;
  background: #fff; border-radius: var(--rayon-m); border: 1px solid var(--bordure);
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}
.secteur:hover { transform: translateY(-3px); box-shadow: var(--ombre-s); border-color: var(--turquoise); }
.secteur__nom { font-family: var(--police-titres); font-weight: 700; color: var(--encre); line-height: 1.25; }
/* Mobile : deux colonnes compactes, icône au-dessus du libellé */
@media (max-width: 575.98px) {
  .secteurs { grid-template-columns: repeat(2, 1fr); gap: .75rem; }
  .secteur { flex-direction: column; align-items: flex-start; gap: .7rem; padding: 1rem; }
  .secteur__nom { font-size: .95rem; }
}
</style>
