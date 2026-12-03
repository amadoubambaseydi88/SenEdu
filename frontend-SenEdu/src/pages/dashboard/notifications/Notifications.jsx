
import { useCallback, useEffect, useState } from 'react'
import {
  Bell,
  Plus,
  Search,
  Trash2,
  X,
  CheckCheck,
  AlertTriangle,
  Info,
  CalendarDays,
  Send,
  CircleCheck,
  Mail,
  RefreshCw,
} from 'lucide-react'
import api from '../../../services/api'

const types = ['Information', 'Succès', 'Alerte', 'Urgent']

const formulaireInitial = {
  titre: '',
  message: '',
  destinataire: '',
  type: 'Information',
}

const obtenirUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    return {}
  }
}

const obtenirDate = (date) => {
  if (!date) return 'Date inconnue'

  const dateFormatee = new Date(date)

  if (Number.isNaN(dateFormatee.getTime())) {
    return 'Date inconnue'
  }

  return dateFormatee.toLocaleString('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

const obtenirIcone = (type) => {
  switch (type) {
    case 'Succès':
      return <CircleCheck size={18} className="text-green-600" />
    case 'Alerte':
      return <AlertTriangle size={18} className="text-orange-500" />
    case 'Urgent':
      return <AlertTriangle size={18} className="text-red-600" />
    default:
      return <Info size={18} className="text-blue-600" />
  }
}

const obtenirCouleur = (type) => {
  switch (type) {
    case 'Succès':
      return 'bg-green-50 text-green-700'
    case 'Alerte':
      return 'bg-orange-50 text-orange-700'
    case 'Urgent':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-blue-50 text-blue-700'
  }
}

function Notifications() {
  const utilisateur = obtenirUtilisateur()
  const estAdministrateur = utilisateur?.role === 'Administrateur'

  const [notifications, setNotifications] = useState([])
  const [personnel, setPersonnel] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Toutes')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(formulaireInitial)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  // Récupérer les notifications et le personnel si Administrateur.
  const recupererDonnees = useCallback(() => {
    const requetes = [
      api.get('/notifications'),
      estAdministrateur
        ? api.get('/personnel')
        : Promise.resolve({ data: { utilisateurs: [] } }),
    ]

    return Promise.allSettled(requetes)
  }, [estAdministrateur])

  // Appliquer les résultats des requêtes.
  const appliquerDonnees = useCallback((resultats) => {
    const [notificationsResultat, personnelResultat] = resultats

    if (notificationsResultat.status === 'fulfilled') {
      const donnees = notificationsResultat.value.data.notifications

      setNotifications(Array.isArray(donnees) ? donnees : [])
      setError('')
    } else {
      setError(
        notificationsResultat.reason?.response?.data?.message ||
          'Impossible de charger les notifications.'
      )
    }

    if (personnelResultat.status === 'fulfilled') {
      const donnees = personnelResultat.value.data.utilisateurs

      setPersonnel(Array.isArray(donnees) ? donnees : [])
    } else if (estAdministrateur) {
      setPersonnel([])
      setError((ancienneErreur) =>
        ancienneErreur ||
        personnelResultat.reason?.response?.data?.message ||
        'Impossible de charger la liste du personnel.'
      )
    }
  }, [estAdministrateur])

  // Chargement initial.
  useEffect(() => {
    let actif = true

    recupererDonnees()
      .then((resultats) => {
        if (actif) appliquerDonnees(resultats)
      })
      .catch(() => {
        if (actif) {
          setError('Impossible de charger les données.')
        }
      })
      .finally(() => {
        if (actif) setLoading(false)
      })

    return () => {
      actif = false
    }
  }, [recupererDonnees, appliquerDonnees])

  // Actualiser les données.
  const chargerDonnees = () => {
    setLoading(true)
    setError('')

    recupererDonnees()
      .then(appliquerDonnees)
      .catch(() => {
        setError('Impossible de charger les données.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  // Statistiques.
  const nonLues = notifications.filter(
    (notification) => !notification.lu
  ).length

  const lues = notifications.filter(
    (notification) => notification.lu
  ).length

  // Recherche et filtrage.
  const notificationsFiltrees = notifications.filter((notification) => {
    const recherche = search.toLowerCase()

    const correspondRecherche =
      notification.titre?.toLowerCase().includes(recherche) ||
      notification.message?.toLowerCase().includes(recherche) ||
      notification.type?.toLowerCase().includes(recherche)

    const correspondFiltre =
      filter === 'Toutes' ||
      (filter === 'Non lues' && !notification.lu) ||
      (filter === 'Lues' && notification.lu)

    return correspondRecherche && correspondFiltre
  })

  // Ouvrir le formulaire.
  const ouvrirModal = () => {
    if (!estAdministrateur) return

    setForm({ ...formulaireInitial })
    setShowModal(true)
    setError('')
  }

  // Fermer le formulaire.
  const fermerModal = () => {
    setShowModal(false)
    setForm({ ...formulaireInitial })
  }

  // Modifier les champs.
  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((ancienForm) => ({
      ...ancienForm,
      [name]: value,
    }))
  }

  // Envoyer une notification.
  const handleSubmit = (e) => {
    e.preventDefault()

    if (!estAdministrateur) {
      setError('Seul un Administrateur peut envoyer une notification.')
      return
    }

    if (
      !form.titre.trim() ||
      !form.message.trim() ||
      !form.destinataire ||
      !form.type
    ) {
      setError('Veuillez remplir tous les champs obligatoires.')
      return
    }

    setSending(true)
    setError('')

    api.post('/notifications', {
      titre: form.titre.trim(),
      message: form.message.trim(),
      destinataire: form.destinataire,
      type: form.type,
    })
      .then(() => {
        fermerModal()
        chargerDonnees()
      })
      .catch((erreur) => {
        setError(
          erreur.response?.data?.message ||
            "Impossible d'envoyer la notification."
        )
      })
      .finally(() => {
        setSending(false)
      })
  }

  // Marquer une notification comme lue.
  const marquerCommeLue = (id) => {
    api.patch(`/notifications/${id}/lue`)
      .then(() => {
        setNotifications((anciennes) =>
          anciennes.map((notification) =>
            notification._id === id
              ? { ...notification, lu: true }
              : notification
          )
        )
      })
      .catch((erreur) => {
        setError(
          erreur.response?.data?.message ||
            'Impossible de modifier cette notification.'
        )
      })
  }

  // Marquer toutes les notifications comme lues.
  const marquerToutesCommeLues = () => {
    if (nonLues === 0) return

    api.patch('/notifications/toutes/lues')
      .then(() => {
        setNotifications((anciennes) =>
          anciennes.map((notification) => ({
            ...notification,
            lu: true,
          }))
        )
      })
      .catch((erreur) => {
        setError(
          erreur.response?.data?.message ||
            'Impossible de modifier les notifications.'
        )
      })
  }

  // Supprimer une notification.
  const supprimerNotification = (id) => {
    if (
      !window.confirm(
        'Voulez-vous vraiment supprimer cette notification ?'
      )
    ) {
      return
    }

    api.delete(`/notifications/${id}`)
      .then(() => {
        setNotifications((anciennes) =>
          anciennes.filter(
            (notification) => notification._id !== id
          )
        )
      })
      .catch((erreur) => {
        setError(
          erreur.response?.data?.message ||
            'Impossible de supprimer cette notification.'
        )
      })
  }

  const personnelActif = personnel.filter(
    (membre) => membre.actif !== false
  )

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#102D4F]">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Consultez et gérez vos notifications.
          </p>
        </div>

        {estAdministrateur && (
          <button
            type="button"
            onClick={ouvrirModal}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#102D4F] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#183e68]"
          >
            <Plus size={18} />
            Nouvelle notification
          </button>
        )}
      </div>

      {/* Message d'erreur */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError('')}
            className="shrink-0"
            aria-label="Fermer le message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="mt-2 text-2xl font-bold text-[#102D4F]">
                {notifications.length}
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Bell size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Non lues</p>
              <p className="mt-2 text-2xl font-bold text-orange-600">
                {nonLues}
              </p>
            </div>

            <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
              <Mail size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Lues</p>
              <p className="mt-2 text-2xl font-bold text-green-600">
                {lues}
              </p>
            </div>

            <div className="rounded-lg bg-green-50 p-3 text-green-600">
              <CheckCheck size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Liste des notifications */}
      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-[#102D4F]">
              Centre de notifications
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {notifications.length} notification(s)
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher..."
                className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-[#F39A32] sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#F39A32]"
            >
              <option value="Toutes">Toutes</option>
              <option value="Non lues">Non lues</option>
              <option value="Lues">Lues</option>
            </select>

            <button
              type="button"
              onClick={chargerDonnees}
              title="Actualiser"
              disabled={loading}
              className="flex items-center justify-center rounded-lg border border-gray-200 px-3 py-2 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
            </button>
          </div>
        </div>

        {/* Tout marquer comme lu */}
        {nonLues > 0 && (
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 bg-blue-50/50 px-5 py-3 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-600">
              Vous avez {nonLues} notification(s) non lue(s).
            </p>

            <button
              type="button"
              onClick={marquerToutesCommeLues}
              className="flex items-center gap-2 text-sm font-medium text-[#102D4F] hover:text-[#F39A32]"
            >
              <CheckCheck size={17} />
              Tout marquer comme lu
            </button>
          </div>
        )}

        {/* Contenu */}
        <div className="divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              Chargement des notifications...
            </div>
          ) : notificationsFiltrees.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <Bell size={36} className="mx-auto text-gray-300" />

              <p className="mt-3 font-medium text-gray-600">
                Aucune notification trouvée
              </p>

              <p className="mt-1 text-sm text-gray-400">
                Les notifications apparaîtront ici.
              </p>
            </div>
          ) : (
            notificationsFiltrees.map((notification) => (
              <div
                key={notification._id}
                className={`flex flex-col gap-4 p-5 transition hover:bg-gray-50 sm:flex-row sm:items-start ${
                  !notification.lu ? 'bg-blue-50/30' : ''
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100">
                  {obtenirIcone(notification.type)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#102D4F]">
                      {notification.titre}
                    </h3>

                    {!notification.lu && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                        Non lue
                      </span>
                    )}

                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${obtenirCouleur(notification.type)}`}
                    >
                      {notification.type}
                    </span>
                  </div>

                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600">
                    {notification.message}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
                    <CalendarDays size={14} />
                    {obtenirDate(notification.createdAt)}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!notification.lu && (
                    <button
                      type="button"
                      onClick={() => marquerCommeLue(notification._id)}
                      title="Marquer comme lue"
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                    >
                      <CheckCheck size={18} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      supprimerNotification(notification._id)
                    }
                    title="Supprimer"
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal nouvelle notification */}
      {showModal && estAdministrateur && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-[#102D4F]">
                  Nouvelle notification
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Envoyer un message à un membre du personnel.
                </p>
              </div>

              <button
                type="button"
                onClick={fermerModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Titre
                </label>

                <input
                  type="text"
                  name="titre"
                  value={form.titre}
                  onChange={handleChange}
                  maxLength={150}
                  placeholder="Titre de la notification"
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#F39A32]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Destinataire
                </label>

                <select
                  name="destinataire"
                  value={form.destinataire}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#F39A32]"
                >
                  <option value="">
                    Sélectionner un utilisateur
                  </option>

                  {personnelActif.map((membre) => (
                    <option key={membre._id} value={membre._id}>
                      {membre.prenom} {membre.nom} — {membre.role}
                    </option>
                  ))}
                </select>

                {personnelActif.length === 0 && (
                  <p className="mt-1 text-xs text-orange-600">
                    Aucun utilisateur actif disponible dans la liste du personnel.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Type de notification
                </label>

                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#F39A32]"
                >
                  {types.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Message
                </label>

                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  maxLength={1000}
                  rows={4}
                  placeholder="Saisir le contenu de la notification..."
                  required
                  className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#F39A32]"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={fermerModal}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={sending || personnelActif.length === 0}
                  className="flex items-center gap-2 rounded-lg bg-[#102D4F] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#183e68] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={16} />
                  {sending ? 'Envoi...' : 'Envoyer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Notifications
