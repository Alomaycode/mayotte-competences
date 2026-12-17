<script setup>
// =============================================================================
// Demande de personnel : reprise de BusinessForm.vue (Eureka preprod).
//
// - Visiteur : création du compte entreprise, connexion, puis dépôt du besoin,
//   en un seul envoi du formulaire.
// - Entreprise déjà connectée : seul le besoin est demandé.
//
// Données personnelles (RGPD) : elles partent directement du navigateur vers
// l'API Eureka (HTTPS), avec l'en-tête X-Site qui indique ce site d'origine.
// Le mot de passe n'est jamais conservé : seul le jeton renvoyé par l'API est
// gardé dans le navigateur, jusqu'à son expiration.
// =============================================================================
import { ref, reactive, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { SITE } from '../../config/site.js'
import { CLE_JETON, connexion, deposerBesoin, getReferentiel, inscrireEntreprise, joindreFichierBesoin } from '../../services/eurekaApi.js'
import { useCompteEntreprise } from '../../composables/useCompteCandidat.js'
import { useCommunes } from '../../composables/useCommunes.js'

const emit = defineEmits(['connexion'])

const CONTRATS = ['Intérim', 'CDD', 'CDI', 'Insertion', 'À définir ensemble']
const ECHEANCES = [
  { valeur: 'NORMAL', libelle: 'Dans les semaines à venir' },
  { valeur: 'HIGH', libelle: 'Urgent' },
  { valeur: 'LOW', libelle: 'Pas pressé' }
]

const { session, rafraichir, jeton } = useCompteEntreprise()
const { communes } = useCommunes()

const f = reactive({
  entreprise: '',
  siret: '',
  domaine: '',
  prenom: '',
  nom: '',
  fonction: '',
  email: '',
  telephone: '',
  commune: '',
  motDePasse: '',
  poste: '',
  contrat: 'Intérim',
  nombre: '1',
  debut: '',
  duree: '',
  urgence: 'NORMAL',
  details: ''
})
const accord = ref(false)

// Fichiers joints (fiche de poste…) : mêmes règles que l'API, lus seulement par les conseillers
const FORMATS = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.odt', '.jpg', '.jpeg', '.png']
const TAILLE_MAX = 10 * 1024 * 1024
const NOMBRE_MAX = 10
const fichiers = ref([])
const erreurFichier = ref('')
const fichiersRefuses = ref([])

function ajouterFichiers(evenement) {
  erreurFichier.value = ''
  for (const fichier of Array.from(evenement.target.files ?? [])) {
    const extension = fichier.name.slice(fichier.name.lastIndexOf('.')).toLowerCase()
    if (!FORMATS.includes(extension)) erreurFichier.value = `« ${fichier.name} » : format non accepté.`
    else if (fichier.size > TAILLE_MAX) erreurFichier.value = `« ${fichier.name} » dépasse 10 Mo.`
    else if (fichiers.value.length >= NOMBRE_MAX) erreurFichier.value = `${NOMBRE_MAX} fichiers au plus.`
    else if (!fichiers.value.some((x) => x.name === fichier.name && x.size === fichier.size)) fichiers.value.push(fichier)
  }
  evenement.target.value = ''
}

const taille = (octets) =>
  octets < 1024 * 1024 ? `${Math.max(1, Math.round(octets / 1024))} Ko` : `${(octets / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`

// Secteurs d'activité (référentiel de l'API) ; liste vide si l'API ne répond pas
const domaines = ref([])
onMounted(async () => {
  try {
    const liste = await getReferentiel('domains')
    if (Array.isArray(liste)) domaines.value = liste.filter((d) => d.isActive !== false)
  } catch {
    // Référentiel indisponible : le secteur reste facultatif
  }
})

const envoi = ref(false)
const termine = ref(false)
const emailPris = ref(false)
const statut = ref(null) // { type: 'ok' | 'erreur', texte }

/** Description envoyée au conseiller : les précisions, plus le contrat et la fonction du contact. */
function description() {
  return [
    f.details.trim(),
    '',
    `Type de contrat souhaité : ${f.contrat}`,
    f.fonction.trim() ? `Fonction du contact : ${f.fonction.trim()}` : null
  ]
    .filter((l) => l !== null)
    .join('\n')
}

async function envoyer() {
  statut.value = null
  emailPris.value = false
  envoi.value = true
  try {
    if (!session.value) {
      // 1. Création du compte entreprise
      await inscrireEntreprise({
        email: f.email.trim(),
        password: f.motDePasse,
        firstName: f.prenom.trim(),
        lastName: f.nom.trim(),
        companyName: f.entreprise.trim(),
        siret: f.siret.replace(/\s/g, '') || null,
        sector: domaines.value.find((d) => d.id === f.domaine)?.label ?? null,
        phone: f.telephone.trim(),
        companyEmail: f.email.trim(),
        commune: f.commune.trim() || null,
        acceptTerms: accord.value
      })
      // 2. Connexion avec ce nouveau compte (le jeton sert à déposer le besoin)
      const nouveauJeton = await connexion(f.email.trim(), f.motDePasse)
      if (nouveauJeton) localStorage.setItem(CLE_JETON, nouveauJeton)
      rafraichir()
    }
    // 3. Dépôt du besoin
    const besoin = await deposerBesoin(
      {
        title: f.poste.trim(),
        positionTitle: f.poste.trim().slice(0, 150),
        description: description(),
        headcount: Math.min(1000, Math.max(1, Number(f.nombre) || 1)),
        activityDomainId: f.domaine || null,
        commune: f.commune.trim() || null,
        startDate: f.debut || null,
        duration: f.duree.trim() || null,
        urgency: f.urgence
      },
      jeton()
    )
    // 4. Fichiers joints : le besoin est déjà enregistré, un fichier refusé ne l'annule pas
    fichiersRefuses.value = []
    for (const fichier of fichiers.value) {
      try {
        await joindreFichierBesoin(besoin.id, fichier, jeton())
      } catch {
        fichiersRefuses.value.push(fichier.name)
      }
    }
    fichiers.value = []
    termine.value = true
    statut.value = {
      type: 'ok',
      texte: "Votre demande est bien envoyée. Un conseiller ALOMAYJOB Compétences l'étudie et vous recontacte rapidement."
    }
  } catch (err) {
    if (/email est déjà utilisé/i.test(err?.message ?? '')) {
      emailPris.value = true
      statut.value = { type: 'erreur', texte: 'Un compte existe déjà avec cette adresse : connectez-vous pour déposer votre demande.' }
    } else {
      statut.value = {
        type: 'erreur',
        texte: `L'envoi n'a pas abouti : ${err?.message || 'erreur inconnue'}. Réessayez ou appelez-nous au ${SITE.contact.telephone}.`
      }
    }
  } finally {
    // Le mot de passe n'est jamais conservé
    f.motDePasse = ''
    envoi.value = false
  }
}

function autreDemande() {
  Object.assign(f, { poste: '', nombre: '1', debut: '', duree: '', urgence: 'NORMAL', details: '' })
  fichiers.value = []
  fichiersRefuses.value = []
  erreurFichier.value = ''
  termine.value = false
  statut.value = null
}
</script>

<template>
  <section id="demande" class="section demande" aria-labelledby="demande-titre">
    <div class="container demande__grille">
      <aside class="aide">
        <p class="surtitre">Demande de personnel</p>
        <h2 id="demande-titre">Déposer une demande de personnel</h2>
        <p class="aide__chapeau">
          Décrivez votre besoin en quelques lignes : un conseiller ALOMAYJOB Compétences vous recontacte rapidement pour
          en parler.
        </p>

        <ul class="aide__points">
          <li><i class="bi bi-check-lg" aria-hidden="true"></i> Sans engagement</li>
          <li><i class="bi bi-check-lg" aria-hidden="true"></i> Un interlocuteur unique</li>
          <li><i class="bi bi-check-lg" aria-hidden="true"></i> Des profils présélectionnés</li>
        </ul>

        <!-- Pour les besoins urgents, le téléphone reste le plus rapide -->
        <div class="direct">
          <p class="direct__titre">Un besoin urgent ?</p>
          <a class="direct__tel" :href="`tel:${SITE.contact.telephoneE164}`">
            <i class="bi bi-telephone" aria-hidden="true"></i> <span class="direct__texte">{{ SITE.contact.telephone }}</span>
          </a>
          <a class="direct__mail" :href="`mailto:${SITE.contact.email}`">
            <i class="bi bi-envelope" aria-hidden="true"></i> <span class="direct__texte">{{ SITE.contact.email }}</span>
          </a>
        </div>
      </aside>

      <!-- Demande envoyée -->
      <div v-if="termine" class="formulaire formulaire--fini" role="status">
        <span class="fini__icone" aria-hidden="true"><i class="bi bi-check-lg"></i></span>
        <p class="fini__texte">{{ statut?.texte }}</p>
        <p v-if="fichiersRefuses.length" class="fini__suite">
          {{ fichiersRefuses.length === 1 ? "Ce fichier n'a pas pu être joint" : "Ces fichiers n'ont pas pu être joints" }} :
          {{ fichiersRefuses.join(', ') }}. Envoyez-{{ fichiersRefuses.length === 1 ? 'le' : 'les' }} à
          <a :href="`mailto:${SITE.contact.email}`">{{ SITE.contact.email }}</a>.
        </p>
        <p class="fini__suite">Un conseiller vous appelle ou vous écrit pour préciser votre besoin et vous proposer des profils.</p>
        <div class="fini__actions">
          <button type="button" class="btn btn-contour" @click="autreDemande">Déposer une autre demande</button>
        </div>
      </div>

      <form v-else class="formulaire" :aria-busy="envoi" @submit.prevent="envoyer">
        <p v-if="session" class="connecte">
          Connecté avec <strong>{{ session.email }}</strong> : votre demande sera rattachée à votre compte entreprise.
        </p>
        <p v-else class="connecte">
          Déjà client ?
          <button type="button" class="lien" @click="emit('connexion')">Connectez-vous</button>
          pour ne pas ressaisir votre entreprise.
        </p>

        <fieldset v-if="!session" class="bloc" :disabled="envoi">
          <legend><span class="bloc__num">1</span> Votre entreprise</legend>
          <div class="grille">
            <div class="champ">
              <label for="entreprise">Nom de l'entreprise <span aria-hidden="true">*</span></label>
              <input id="entreprise" v-model="f.entreprise" type="text" required maxlength="255" autocomplete="organization" />
            </div>
            <div class="champ">
              <label for="siret">SIRET <span class="champ__facultatif">(facultatif)</span></label>
              <input id="siret" v-model="f.siret" type="text" inputmode="numeric" pattern="[0-9 ]{14,17}" maxlength="17" placeholder="14 chiffres" />
            </div>
            <div class="champ">
              <label for="prenom-pro">Prénom <span aria-hidden="true">*</span></label>
              <input id="prenom-pro" v-model="f.prenom" type="text" required maxlength="100" autocomplete="given-name" />
            </div>
            <div class="champ">
              <label for="nom-pro">Nom <span aria-hidden="true">*</span></label>
              <input id="nom-pro" v-model="f.nom" type="text" required maxlength="100" autocomplete="family-name" />
            </div>
            <div class="champ">
              <label for="email-pro">Adresse e-mail <span aria-hidden="true">*</span></label>
              <input id="email-pro" v-model="f.email" type="email" required maxlength="254" autocomplete="email" />
            </div>
            <div class="champ">
              <label for="tel-pro">Téléphone <span aria-hidden="true">*</span></label>
              <input id="tel-pro" v-model="f.telephone" type="tel" required maxlength="30" autocomplete="tel" />
            </div>
            <div class="champ">
              <label for="fonction">Fonction</label>
              <input id="fonction" v-model="f.fonction" type="text" maxlength="100" placeholder="Dirigeant, responsable RH…" autocomplete="organization-title" />
            </div>
            <div class="champ">
              <label for="mdp-pro">Mot de passe <span aria-hidden="true">*</span></label>
              <input id="mdp-pro" v-model="f.motDePasse" type="password" required minlength="8" maxlength="128" autocomplete="new-password" aria-describedby="mdp-pro-aide" />
              <p id="mdp-pro-aide" class="champ__aide">8 caractères minimum, pour vos prochaines demandes.</p>
            </div>
          </div>
        </fieldset>

        <fieldset class="bloc" :disabled="envoi">
          <legend><span class="bloc__num">{{ session ? 1 : 2 }}</span> Votre besoin</legend>
          <div class="champ">
            <label for="poste">Poste recherché <span aria-hidden="true">*</span></label>
            <input id="poste" v-model="f.poste" type="text" required maxlength="150" placeholder="Ex. : manœuvre BTP, agent administratif…" />
          </div>

          <fieldset class="contrats">
            <legend>Type de contrat</legend>
            <div class="contrats__choix">
              <label v-for="c in CONTRATS" :key="c" class="pastille">
                <input v-model="f.contrat" type="radio" name="contrat-entreprise" :value="c" />
                <span>{{ c }}</span>
              </label>
            </div>
          </fieldset>

          <div class="grille">
            <div class="champ">
              <label for="secteur">Secteur d'activité</label>
              <select id="secteur" v-model="f.domaine">
                <option value="">Choisir…</option>
                <option v-for="d in domaines" :key="d.id" :value="d.id">{{ d.label }}</option>
              </select>
            </div>
            <div class="champ">
              <label for="commune-pro">Lieu de travail</label>
              <select v-if="communes.length" id="commune-pro" v-model="f.commune">
                <option value="">Choisir…</option>
                <option v-for="c in communes" :key="c.id" :value="c.name">{{ c.name }}</option>
              </select>
              <input v-else id="commune-pro" v-model="f.commune" type="text" maxlength="100" placeholder="Ex. : Mamoudzou" />
            </div>
            <div class="champ">
              <label for="nombre">Nombre de personnes <span aria-hidden="true">*</span></label>
              <input id="nombre" v-model="f.nombre" type="number" min="1" max="1000" step="1" required inputmode="numeric" />
            </div>
            <div class="champ">
              <label for="debut">Date de début souhaitée</label>
              <input id="debut" v-model="f.debut" type="date" />
            </div>
            <div class="champ">
              <label for="duree">Durée de la mission</label>
              <input id="duree" v-model="f.duree" type="text" maxlength="100" placeholder="Ex. : 3 mois, 2 semaines…" />
            </div>
            <div class="champ">
              <label for="urgence">Échéance</label>
              <select id="urgence" v-model="f.urgence">
                <option v-for="u in ECHEANCES" :key="u.valeur" :value="u.valeur">{{ u.libelle }}</option>
              </select>
            </div>
          </div>

          <div class="champ">
            <label for="details">Précisions sur le besoin <span aria-hidden="true">*</span></label>
            <textarea
              id="details"
              v-model="f.details"
              rows="5"
              required
              maxlength="4000"
              placeholder="Contexte de la mission, horaires, compétences ou permis demandés…"
            ></textarea>
          </div>

          <div class="champ">
            <p class="champ__titre" id="fichiers-titre">
              Fiche de poste ou autres documents <span class="champ__facultatif">(facultatif)</span>
            </p>
            <p class="champ__aide">Lus uniquement par nos conseillers. PDF, Word, Excel, JPEG ou PNG, 10 Mo au plus par fichier.</p>
            <ul v-if="fichiers.length" class="fichiers">
              <li v-for="(fichier, i) in fichiers" :key="fichier.name + fichier.size">
                <span class="fichiers__nom">{{ fichier.name }}</span>
                <span class="champ__aide">{{ taille(fichier.size) }}</span>
                <button type="button" class="lien" @click="fichiers.splice(i, 1)">
                  Retirer<span class="visually-hidden"> {{ fichier.name }}</span>
                </button>
              </li>
            </ul>
            <label v-if="fichiers.length < NOMBRE_MAX" class="bouton-fichier">
              <i class="bi bi-paperclip" aria-hidden="true"></i>
              {{ fichiers.length ? 'Ajouter un autre fichier' : 'Joindre un fichier' }}
              <input
                class="visually-hidden"
                type="file"
                multiple
                :accept="FORMATS.join(',')"
                aria-describedby="fichiers-titre"
                @change="ajouterFichiers"
              />
            </label>
            <p v-if="erreurFichier" class="champ__erreur" role="alert">{{ erreurFichier }}</p>
          </div>
        </fieldset>

        <label v-if="!session" class="accord">
          <input v-model="accord" type="checkbox" required :disabled="envoi" />
          <span>
            J'accepte que ces informations soient utilisées par ALOMAYJOB Compétences pour traiter ma demande
            (<RouterLink to="/confidentialite">politique de confidentialité</RouterLink>). <span aria-hidden="true">*</span>
          </span>
        </label>

        <div class="envoi">
          <button type="submit" class="btn btn-marque envoi__bouton" :disabled="envoi">
            <span v-if="envoi" class="roue" aria-hidden="true"></span>
            {{ envoi ? 'Envoi en cours…' : 'Envoyer ma demande' }}
            <i v-if="!envoi" class="bi bi-arrow-right" aria-hidden="true"></i>
          </button>
          <p class="envoi__note"><span aria-hidden="true">*</span> Champs obligatoires</p>
        </div>

        <p v-if="statut" class="message" :class="`message--${statut.type}`" role="alert">
          {{ statut.texte }}
          <button v-if="emailPris" type="button" class="lien" @click="emit('connexion', f.email.trim())">Me connecter</button>
        </p>
        <p class="direct-aide">
          Vous préférez en parler ? Appelez le <a :href="`tel:${SITE.contact.telephoneE164}`">{{ SITE.contact.telephone }}</a>.
        </p>
      </form>
    </div>
  </section>
</template>

<style scoped>
/* Même mise en page que le dépôt de CV de la page Candidats : fond turquoise pâle, carte blanche */
.demande { background: var(--turquoise-pale); }
.demande__grille {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: clamp(32px, 5vw, 72px);
  align-items: start;
}

.aide { position: sticky; top: calc(var(--hauteur-entete) + 24px); }
.aide h2 { font-size: clamp(1.8rem, 3.4vw, 2.6rem); font-weight: 800; }
.aide__chapeau { margin: 12px 0 0; font-size: 1.08rem; color: var(--texte-doux); }
.aide__points { list-style: none; display: grid; gap: 10px; margin: 28px 0 0; padding: 0; }
.aide__points li { display: flex; align-items: center; gap: 12px; font-weight: 600; color: var(--turquoise-nuit); }
.aide__points i {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--orange);
  color: #fff;
}

.direct {
  display: grid;
  gap: 10px;
  margin-top: 36px;
  padding: 26px;
  border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 64px;
  background: var(--turquoise-nuit);
  color: #cfe3e4;
}
.direct__titre { margin: 0; font-family: var(--police-titres); font-weight: 700; font-size: 1.2rem; color: #ffc49b; }
.direct a { display: inline-flex; align-items: center; gap: 10px; color: #fff; text-decoration: none; overflow-wrap: anywhere; }
/* Même repère que le menu : un petit trait sous le début du lien, qui s'allonge au survol */
.direct__texte {
  padding-bottom: 6px;
  background: linear-gradient(var(--orange), var(--orange)) left bottom / 28px 3px no-repeat;
  transition: background-size .25s ease;
}
.direct a:hover .direct__texte, .direct a:focus-visible .direct__texte { background-size: 100% 3px; }
.direct__tel { font-family: var(--police-titres); font-weight: 800; font-size: clamp(1.3rem, 2.2vw, 1.6rem); }
.direct :focus-visible { outline-color: #fff; }

.formulaire {
  display: grid;
  gap: 8px;
  padding: clamp(20px, 3.4vw, 40px);
  border-radius: var(--rayon-l);
  background: #fff;
  box-shadow: 0 30px 60px -36px rgba(11, 59, 64, 0.4);
}

.bloc { margin: 0; padding: 0 0 24px; border: 0; border-bottom: 1px solid #e3eeee; min-width: 0; display: grid; gap: 18px; }
.bloc + .bloc { padding-top: 24px; }
.bloc > legend {
  display: flex;
  align-items: center;
  gap: 12px;
  float: left;
  width: 100%;
  margin: 0;
  padding: 0;
  font-family: var(--police-titres);
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--turquoise-nuit);
}
.bloc > legend + * { clear: both; }
.bloc__num {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--orange);
  color: #fff;
  font-size: 0.95rem;
}

.grille { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 20px; }
.champ { display: grid; gap: 8px; min-width: 0; align-content: start; }
.champ label, .contrats legend { font-weight: 600; color: var(--turquoise-nuit); font-size: 0.98rem; }
.champ input, .champ textarea, .champ select {
  width: 100%;
  min-height: 50px;
  padding: 11px 16px;
  border: 1.5px solid var(--trait);
  border-radius: var(--rayon-s);
  background: var(--sable);
  font: inherit;
  color: var(--encre);
  transition: border-color .15s ease, background-color .15s ease, box-shadow .15s ease;
}
.champ textarea { resize: vertical; min-height: 130px; }
.champ input:focus, .champ textarea:focus, .champ select:focus { border-color: var(--turquoise-fonce); background: #fff; outline: none; box-shadow: 0 0 0 3px var(--turquoise-pale); }
.champ input:user-invalid, .champ textarea:user-invalid { border-color: #c4321f; }

.contrats { margin: 0; padding: 0; border: 0; min-width: 0; }
.contrats legend { float: none; width: auto; padding: 0; margin-bottom: 8px; }
.contrats__choix { display: flex; flex-wrap: wrap; gap: 8px; }
.pastille input { position: absolute; opacity: 0; pointer-events: none; }
.pastille span {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 16px;
  border: 1.5px solid var(--trait);
  border-radius: 999px;
  font-weight: 600;
  color: var(--turquoise-nuit);
  cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease;
}
.pastille span:hover { border-color: var(--turquoise-fonce); }
.pastille input:checked + span { background: var(--turquoise-fonce); border-color: var(--turquoise-fonce); color: #fff; }
.pastille input:focus-visible + span { outline: 3px solid var(--orange); outline-offset: 3px; }

.envoi { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin-top: 16px; }
.envoi__bouton { min-width: 260px; justify-content: center; }
.envoi__bouton:disabled { opacity: 0.75; cursor: progress; }
.envoi__note { margin: 0; font-size: 0.9rem; color: var(--texte-doux); }

.message { margin: 12px 0 0; padding: 14px 18px; border-radius: var(--rayon-s); font-weight: 600; }
.message--ok { background: #eaf7ef; color: #13693a; }
.message--erreur { background: #fdecea; color: #a12a1a; }
.lien { padding: 0; border: 0; background: none; font: inherit; font-weight: 700; color: var(--turquoise-fonce); text-decoration: underline; text-underline-offset: 0.18em; cursor: pointer; }
.message .lien { color: inherit; margin-left: 4px; }
.connecte { margin: 0 0 10px; color: var(--texte-doux); }
.connecte strong { color: var(--turquoise-nuit); }
.champ__facultatif { font-weight: 400; color: var(--texte-doux); }
.champ__aide { margin: 0; font-size: 0.88rem; color: var(--texte-doux); }
.champ__titre { margin: 0; font-weight: 600; color: var(--turquoise-nuit); font-size: 0.98rem; }
.champ__erreur { margin: 0; font-size: 0.9rem; font-weight: 600; color: #c4321f; }
.fichiers { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.fichiers li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; padding: 10px 14px; border-radius: 10px; background: var(--turquoise-pale); }
.fichiers__nom { flex: 1 1 160px; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
.bouton-fichier {
  justify-self: start; display: inline-flex; align-items: center; gap: 8px;
  padding: 9px 16px; border: 1.5px dashed var(--turquoise-fonce); border-radius: 999px;
  font-weight: 600; color: var(--turquoise-fonce); cursor: pointer;
}
.bouton-fichier:hover, .bouton-fichier:focus-within { background: var(--turquoise-pale); }
.bouton-fichier:focus-within { outline: 3px solid var(--turquoise-fonce); outline-offset: 2px; }
.accord { display: flex; align-items: flex-start; gap: 12px; margin-top: 8px; color: var(--texte-doux); cursor: pointer; }
.accord input { width: 20px; height: 20px; margin-top: 2px; flex-shrink: 0; accent-color: var(--turquoise-fonce); }
.direct-aide { margin: 6px 0 0; color: var(--texte-doux); font-size: 0.95rem; }
.direct-aide a { font-weight: 700; }

/* Confirmation après l'envoi */
.formulaire--fini { justify-items: start; gap: 14px; align-content: start; }
.fini__icone { display: grid; place-items: center; width: 60px; height: 60px; border-radius: 50%; background: var(--orange); color: #fff; font-size: 1.8rem; }
.fini__texte { margin: 0; font-family: var(--police-titres); font-size: 1.3rem; font-weight: 700; color: var(--turquoise-nuit); line-height: 1.3; }
.fini__suite { margin: 0; color: var(--texte-doux); }
.fini__actions { display: flex; flex-wrap: wrap; gap: 12px; }

.roue { width: 18px; height: 18px; border: 2.5px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: tourne .8s linear infinite; }
@keyframes tourne { to { transform: rotate(360deg); } }

@media (max-width: 900px) {
  .demande__grille { grid-template-columns: 1fr; }
  .aide { position: static; }
}
@media (max-width: 560px) {
  .grille { grid-template-columns: 1fr; }
  .envoi__bouton { width: 100%; min-width: 0; }
}
</style>
