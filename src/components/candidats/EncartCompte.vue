<script setup>
// =============================================================================
// Encart « Déjà inscrit ? » du haut de la page Candidats : visible, mais plus
// discret que les deux boutons principaux. Repris de HeroAccount.vue (Eureka).
//
// Différence avec Eureka : ALOMAYJOB Compétences n'a pas (encore) d'espace
// candidat. Une fois connecté, le candidat reste sur la page et postule en un
// clic avec son CV enregistré ; l'encart propose alors de se déconnecter.
// =============================================================================
import { useCompteCandidat } from '../../composables/useCompteCandidat.js'

defineEmits(['connexion'])
const { session, deconnexion } = useCompteCandidat()
</script>

<template>
  <div class="compte">
    <span class="compte__icone" aria-hidden="true"><i class="bi bi-person"></i></span>
    <p v-if="session" class="compte__texte">
      <strong>Vous êtes connecté(e).</strong> Postulez en un clic avec votre CV enregistré.
    </p>
    <p v-else class="compte__texte">
      <strong>Déjà inscrit ?</strong> Connectez-vous pour postuler en un clic avec votre CV enregistré.
    </p>
    <button v-if="session" type="button" class="compte__bouton" @click="deconnexion">Se déconnecter</button>
    <button v-else type="button" class="compte__bouton" @click="$emit('connexion')">Se connecter</button>
  </div>
</template>

<style scoped>
.compte {
  display: flex;
  align-items: center;
  gap: 14px;
  max-width: 540px;
  margin-top: 22px;
  padding: 12px 12px 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.07);
}
.compte__icone {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(234, 105, 20, 0.2);
  color: #ffc49b;
  font-size: 1.3rem;
}
.compte__texte { flex: 1; margin: 0; font-size: 0.95rem; line-height: 1.4; color: #cfe3e4; }
.compte__texte strong { color: #fff; }
.compte__bouton {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  min-height: 42px;
  padding: 0 20px;
  border: 0;
  border-radius: 999px;
  background: #fff;
  color: var(--turquoise-nuit);
  font-family: var(--police-titres);
  font-weight: 700;
  font-size: 0.98rem;
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease;
}
.compte__bouton:hover { background: var(--orange); color: #fff; }

@media (max-width: 520px) {
  .compte { flex-wrap: wrap; }
  .compte__texte { flex-basis: calc(100% - 58px); }
  .compte__bouton { width: 100%; justify-content: center; }
}
</style>
