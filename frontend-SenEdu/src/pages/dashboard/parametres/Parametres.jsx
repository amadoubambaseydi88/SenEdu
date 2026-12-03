
import { useCallback, useEffect, useState } from 'react'
import {
  Settings,
  School,
  User,
  Bell,
  ShieldCheck,
  Database,
  Globe,
  Coins,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
} from 'lucide-react'
import api from '../../../services/api'

const obtenirUtilisateur = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const ancienUser = JSON.parse(
      localStorage.getItem('utilisateur') || 'null'
    )

    return user || ancienUser
  } catch {
    return null
  }
}

const formulaireInitial = {
  ancienMotDePasse: '',
  nouveauMotDePasse: '',
  confirmationMotDePasse: '',
}

const preferencesInitiales = {
  inscriptions: true,
  paiements: true,
  presences: true,
  notes: true,
  systeme: true,
}

const optionsNotifications = [
  {
    id: 'inscriptions',
    titre: 'Inscriptions',
    description: 'Notifications concernant les nouvelles inscriptions et les dossiers étudiants.',
  },
  {
    id: 'paiements',
    titre: 'Paiements',
    description: 'Notifications concernant les paiements et les opérations financières.',
  },
  {
    id: 'presences',
    titre: 'Présences',
    description: 'Notifications concernant les absences, retards et présences.',
  },
  {
    id: 'notes',
    titre: 'Notes',
    description: 'Notifications concernant les notes et les résultats des étudiants.',
  },
  {
    id: 'systeme',
    titre: 'Système',
    description: 'Notifications générales et informations importantes de SenEdu.',
  },
]

export default function Parametres() {
  const [activeTab, setActiveTab] = useState('systeme')
  const [parametres, setParametres] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [formulaire, setFormulaire] = useState(formulaireInitial)
  const [modificationEnCours, setModificationEnCours] = useState(false)
  const [messageSucces, setMessageSucces] = useState('')
  const [erreurMotDePasse, setErreurMotDePasse] = useState('')
  const [afficherMotsDePasse, setAfficherMotsDePasse] = useState(false)

  const [preferences, setPreferences] = useState(preferencesInitiales)
  const [chargementPreferences, setChargementPreferences] = useState(false)
  const [enregistrementPreferences, setEnregistrementPreferences] =
    useState(false)
  const [erreurPreferences, setErreurPreferences] = useState('')
  const [messagePreferences, setMessagePreferences] = useState('')

  const utilisateur = obtenirUtilisateur()

  const chargerParametres = useCallback(() => {
    setChargement(true)
    setErreur('')

    api
      .get('/parametres')
      .then((response) => {
        setParametres(response.data?.parametres || null)
      })
      .catch((error) => {
        setErreur(
          error.response?.data?.message ||
            'Impossible de récupérer les paramètres.'
        )
      })
      .finally(() => {
        setChargement(false)
      })
  }, [])

  const chargerPreferences = useCallback(() => {
    setChargementPreferences(true)
    setErreurPreferences('')
    setMessagePreferences('')

    api
      .get('/auth/preferences-notifications')
      .then((response) => {
        setPreferences({
          ...preferencesInitiales,
          ...(response.data?.preferences || {}),
        })
      })
      .catch((error) => {
        setErreurPreferences(
          error.response?.data?.message ||
            'Impossible de récupérer vos préférences.'
        )
      })
      .finally(() => {
        setChargementPreferences(false)
      })
  }, [])

  useEffect(() => {
    const timer = setTimeout(chargerParametres, 0)
    return () => clearTimeout(timer)
  }, [chargerParametres])

  useEffect(() => {
    if (activeTab !== 'preferences') return

    const timer = setTimeout(chargerPreferences, 0)
    return () => clearTimeout(timer)
  }, [activeTab, chargerPreferences])

  const tabs = [
    { id: 'systeme', label: 'Informations système', icon: School },
    { id: 'profil', label: 'Mon profil', icon: User },
    { id: 'preferences', label: 'Préférences', icon: Bell },
    { id: 'securite', label: 'Sécurité', icon: ShieldCheck },
  ]

  const informations = parametres
    ? [
        {
          label: 'Nom de l’application',
          value: parametres.nomApplication,
          icon: School,
        },
        {
          label: 'Version',
          value: parametres.version,
          icon: Settings,
        },
        {
          label: 'Devise',
          value: parametres.devise,
          icon: Coins,
        },
        {
          label: 'Fuseau horaire',
          value: parametres.fuseauHoraire,
          icon: Globe,
        },
      ]
    : []

  const informationsProfil = [
    { label: 'Nom', value: utilisateur?.nom },
    { label: 'Prénom', value: utilisateur?.prenom },
    { label: 'Adresse e-mail', value: utilisateur?.email },
    { label: 'Téléphone', value: utilisateur?.telephone },
    { label: 'Rôle', value: utilisateur?.role },
  ]

  const modifierChamp = (event) => {
    const { name, value } = event.target

    setFormulaire((precedent) => ({
      ...precedent,
      [name]: value,
    }))

    setMessageSucces('')
    setErreurMotDePasse('')
  }

  const modifierPreference = (id) => {
    setPreferences((precedentes) => ({
      ...precedentes,
      [id]: !precedentes[id],
    }))

    setMessagePreferences('')
    setErreurPreferences('')
  }

  const enregistrerPreferences = () => {
    setEnregistrementPreferences(true)
    setErreurPreferences('')
    setMessagePreferences('')

    api
      .patch('/auth/preferences-notifications', preferences)
      .then((response) => {
        setPreferences({
          ...preferencesInitiales,
          ...(response.data?.preferences || preferences),
        })

        setMessagePreferences(
          response.data?.message ||
            'Vos préférences ont été enregistrées avec succès.'
        )
      })
      .catch((error) => {
        setErreurPreferences(
          error.response?.data?.message ||
            'Impossible d’enregistrer vos préférences.'
        )
      })
      .finally(() => {
        setEnregistrementPreferences(false)
      })
  }

  const changerMotDePasse = (event) => {
    event.preventDefault()

    setMessageSucces('')
    setErreurMotDePasse('')

    if (
      !formulaire.ancienMotDePasse ||
      !formulaire.nouveauMotDePasse ||
      !formulaire.confirmationMotDePasse
    ) {
      setErreurMotDePasse('Veuillez remplir tous les champs.')
      return
    }

    if (formulaire.nouveauMotDePasse.length < 8) {
      setErreurMotDePasse(
        'Le nouveau mot de passe doit contenir au moins 8 caractères.'
      )
      return
    }

    if (
      formulaire.nouveauMotDePasse !==
      formulaire.confirmationMotDePasse
    ) {
      setErreurMotDePasse(
        'Les deux nouveaux mots de passe ne correspondent pas.'
      )
      return
    }

    setModificationEnCours(true)

    api
      .patch('/auth/mot-de-passe', formulaire)
      .then((response) => {
        setMessageSucces(
          response.data?.message ||
            'Votre mot de passe a été modifié avec succès.'
        )
        setFormulaire(formulaireInitial)
      })
      .catch((error) => {
        setErreurMotDePasse(
          error.response?.data?.message ||
            'Impossible de modifier le mot de passe.'
        )
      })
      .finally(() => {
        setModificationEnCours(false)
      })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#102D4F]">
            Paramètres de la plateforme
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Consultez les informations et la configuration de SenEdu.
          </p>
        </div>

        <button
          type="button"
          onClick={chargerParametres}
          disabled={chargement}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#102D4F] hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={chargement ? 'animate-spin' : ''}
          />
          Actualiser
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className="h-fit rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
          <p className="px-3 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Configuration
          </p>

          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon

              return (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#102D4F] text-white'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </aside>

        <section className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          {activeTab === 'systeme' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-[#102D4F]">
                  Informations système
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Informations techniques de la plateforme SenEdu.
                </p>
              </div>

              {chargement ? (
                <div className="flex min-h-48 items-center justify-center">
                  <RefreshCw
                    size={28}
                    className="animate-spin text-[#F39A32]"
                  />
                </div>
              ) : erreur ? (
                <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={20} className="shrink-0" />
                  <p>{erreur}</p>
                </div>
              ) : parametres ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {informations.map((item) => {
                      const Icon = item.icon

                      return (
                        <div
                          key={item.label}
                          className="rounded-xl border border-slate-100 p-5"
                        >
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-50 p-2 text-[#102D4F]">
                              <Icon size={20} />
                            </div>
                            <p className="text-sm text-slate-500">
                              {item.label}
                            </p>
                          </div>

                          <p className="mt-4 text-lg font-semibold text-[#102D4F]">
                            {item.value || 'Non renseigné'}
                          </p>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                        <Database size={22} />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">
                          Connexion à la base de données
                        </p>
                        <p className="text-sm text-slate-500">
                          État de la connexion MongoDB
                        </p>
                      </div>
                    </div>

                    <span
                      className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${
                        parametres.baseDeDonnees === 'Connectée'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      <CheckCircle2 size={15} />
                      {parametres.baseDeDonnees || 'Indisponible'}
                    </span>
                  </div>
                </>
              ) : (
                <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                  Aucune information système disponible.
                </p>
              )}
            </div>
          )}

          {activeTab === 'profil' && (
            <div className="space-y-6">
              <div>
                <User size={30} className="text-[#102D4F]" />
                <h3 className="mt-3 text-lg font-semibold text-[#102D4F]">
                  Mon profil
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Informations du compte actuellement connecté.
                </p>
              </div>

              {utilisateur ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {informationsProfil.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-100 p-4"
                    >
                      <p className="text-sm text-slate-500">{item.label}</p>
                      <p className="mt-2 font-semibold text-[#102D4F]">
                        {item.value || 'Non renseigné'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                  Les informations du profil ne sont pas disponibles.
                </p>
              )}

              <p className="text-sm text-slate-500">
                Les informations du profil sont consultables ici.
              </p>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <div>
                <Bell size={30} className="text-[#102D4F]" />
                <h3 className="mt-3 text-lg font-semibold text-[#102D4F]">
                  Préférences de notification
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Choisissez les notifications que vous souhaitez recevoir
                  sur votre compte.
                </p>
              </div>

              {messagePreferences && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  <CheckCircle2 size={19} />
                  {messagePreferences}
                </div>
              )}

              {erreurPreferences && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={19} />
                  {erreurPreferences}
                </div>
              )}

              {chargementPreferences ? (
                <div className="flex min-h-40 items-center justify-center">
                  <RefreshCw
                    size={28}
                    className="animate-spin text-[#F39A32]"
                  />
                </div>
              ) : (
                <>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-100">
                    {optionsNotifications.map((option) => (
                      <label
                        key={option.id}
                        htmlFor={`preference-${option.id}`}
                        className="flex cursor-pointer items-center justify-between gap-4 p-4 transition hover:bg-slate-50"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#102D4F]">
                            {option.titre}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {option.description}
                          </p>
                        </div>

                        <input
                          id={`preference-${option.id}`}
                          type="checkbox"
                          checked={Boolean(preferences[option.id])}
                          onChange={() => modifierPreference(option.id)}
                          className="h-5 w-5 shrink-0 cursor-pointer accent-[#102D4F]"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <p className="text-xs text-slate-500">
                      Vos choix seront conservés sur votre compte.
                    </p>

                    <button
                      type="button"
                      onClick={enregistrerPreferences}
                      disabled={enregistrementPreferences}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#102D4F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#183e66] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {enregistrementPreferences ? (
                        <RefreshCw size={18} className="animate-spin" />
                      ) : (
                        <Save size={18} />
                      )}
                      {enregistrementPreferences
                        ? 'Enregistrement...'
                        : 'Enregistrer les préférences'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'securite' && (
            <div className="max-w-xl space-y-6">
              <div>
                <LockKeyhole size={30} className="text-[#102D4F]" />
                <h3 className="mt-3 text-lg font-semibold text-[#102D4F]">
                  Sécurité du compte
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Modifiez le mot de passe de votre compte SenEdu.
                </p>
              </div>

              {messageSucces && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  <CheckCircle2 size={19} />
                  {messageSucces}
                </div>
              )}

              {erreurMotDePasse && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={19} />
                  {erreurMotDePasse}
                </div>
              )}

              <form onSubmit={changerMotDePasse} className="space-y-5">
                {[
                  {
                    name: 'ancienMotDePasse',
                    label: 'Ancien mot de passe',
                    placeholder: 'Saisir votre ancien mot de passe',
                  },
                  {
                    name: 'nouveauMotDePasse',
                    label: 'Nouveau mot de passe',
                    placeholder: '8 caractères minimum',
                  },
                  {
                    name: 'confirmationMotDePasse',
                    label: 'Confirmer le nouveau mot de passe',
                    placeholder: 'Saisir à nouveau le mot de passe',
                  },
                ].map((champ) => (
                  <div key={champ.name} className="space-y-2">
                    <label
                      htmlFor={champ.name}
                      className="text-sm font-medium text-slate-700"
                    >
                      {champ.label}
                    </label>

                    <div className="relative">
                      <input
                        id={champ.name}
                        name={champ.name}
                        type={afficherMotsDePasse ? 'text' : 'password'}
                        value={formulaire[champ.name]}
                        onChange={modifierChamp}
                        placeholder={champ.placeholder}
                        autoComplete="off"
                        required
                        minLength={
                          champ.name !== 'ancienMotDePasse' ? 8 : undefined
                        }
                        className="w-full rounded-lg border border-slate-200 px-4 py-3 pr-12 text-sm outline-none transition focus:border-[#102D4F] focus:ring-2 focus:ring-blue-100"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setAfficherMotsDePasse((visible) => !visible)
                        }
                        aria-label={
                          afficherMotsDePasse
                            ? 'Masquer les mots de passe'
                            : 'Afficher les mots de passe'
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#102D4F]"
                      >
                        {afficherMotsDePasse ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}

                <p className="text-xs text-slate-500">
                  Le nouveau mot de passe doit contenir au moins 8 caractères.
                </p>

                <button
                  type="submit"
                  disabled={modificationEnCours}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#102D4F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#183e66] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {modificationEnCours ? (
                    <RefreshCw size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  {modificationEnCours
                    ? 'Modification en cours...'
                    : 'Modifier le mot de passe'}
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
