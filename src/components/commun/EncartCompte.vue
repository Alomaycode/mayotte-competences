<script setup>
// =============================================================================
// Encart « Déjà inscrit ? » des hauts de page Candidats et Entreprises : visible,
// mais plus discret que les deux boutons principaux. Repris de HeroAccount.vue
// (Eureka preprod).
//
// Différence avec Eureka : ALOMAYJOB Compétences n'a pas (encore) d'espace
// candidat ni d'espace entreprise. Une fois connecté, on reste sur la page
// (postuler en un clic, ou déposer une demande sans ressaisir l'entreprise) ;
// l'encart propose alors de se déconnecter et, pour une entreprise, de changer
// son adresse de connexion (« adresse »).
// =============================================================================
import { useCompteCandidat, useCompteEntreprise } from '../../composables/useCompteCandidat.js'

const props = defineProps({ public: { type: String, default: 'candidat' } }) // 'candidat' | 'entreprise'
defineEmits(['connexion', 'adresse'])
const { session, deconnexion } = props.public === 'entreprise' ? useCompteEntreprise() : useCompteCandidat()

const TEXTES = {
  candidat: {
    invite: ['Déjà inscrit ?', 'Connectez-vous pour postuler en un clic avec votre CV enregistré.'],
    connecte: ['Vous êtes connecté(e).', 'Postulez en un clic avec votre CV enregistré.']
  },
  entreprise: {
    invite: ['Déjà client ?', 'Connectez-vous pour déposer une demande sans ressaisir votre entreprise.'],
    connecte: ['Vous êtes connecté(e).', 'Vos nouvelles demandes sont rattachées à votre compte entreprise.']
  }
}
const t = TEXTES[props.public] ?? TEXTES.candidat
</script>

<template>
  <div class="compte">
    <span class="compte__icone" aria-hidden="true"><i class="bi" :class="public === 'entreprise' ? 'bi-building' : 'bi-person'"></i></span>
    <p class="compte__texte">
      <strong>{{ (session ? t.connecte : t.invite)[0] }}</strong> {{ (session ? t.connecte : t.invite)[1] }}
      <span v-if="session && public === 'entreprise'" class="compte__adresse">
        {{ session.email }}
        <button type="button" class="compte__lien" @click="$emit('adresse')">Modifier mon adresse de connexion</button>
      </span>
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
.compte__adresse { display: block; margin-top: 6px; overflow-wrap: anywhere; }
.compte__lien { display: block; padding: 2px 0; border: 0; background: none; font: inherit; font-weight: 650; color: #ffc49b; text-align: left; text-decoration: underline; cursor: pointer; }
.compte__lien:hover { color: #fff; }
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
