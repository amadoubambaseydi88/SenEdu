
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  UserCog,
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Power,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import api from '../../../services/api'

const roles = [
  'Administrateur',
  'Responsable pédagogique',
  'Comptable',
  'Agent administratif',
  'Secrétaire',
  'Enseignant',
  'Autres personnels',
]

const emptyForm = {
  nom: '',
  prenom: '',
  email: '',
  telephone: '',
  motDePasse: '',
  role: 'Agent administratif',
  fonction: '',
}

const obtenirUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

const obtenirId = (personne) => personne?._id || personne?.id

export default function Personnel() {
  const [personnel, setPersonnel] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [actionId, setActionId] = useState(null)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  const utilisateurConnecte = obtenirUtilisateur()
  const idConnecte = obtenirId(utilisateurConnecte)

  const chargerPersonnel = useCallback(() => {
    setChargement(true)
    setErreur('')

    api
      .get('/personnel')
      .then((response) => {
        setPersonnel(
          Array.isArray(response.data?.utilisateurs)
            ? response.data.utilisateurs
            : []
        )
      })
      .catch((error) => {
        setErreur(
          error.response?.data?.message ||
            'Impossible de récupérer le personnel.'
        )
      })
      .finally(() => {
        setChargement(false)
      })
  }, [])

  useEffect(() => {
    const timer = setTimeout(chargerPersonnel, 0)
    return () => clearTimeout(timer)
  }, [chargerPersonnel])

  const actifs = personnel.filter((p) => p.actif === true).length
  const inactifs = personnel.filter((p) => p.actif === false).length

  const filteredPersonnel = personnel.filter((p) =>
    `${p.nom || ''} ${p.prenom || ''} ${p.email || ''} ${p.role || ''} ${p.fonction || ''}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  )

  const ouvrirAjout = () => {
    setEditingId(null)
    setForm(emptyForm)
    setErreur('')
    setMessage('')
    setShowModal(true)
  }

  const ouvrirModification = (personne) => {
    setEditingId(obtenirId(personne))
    setForm({
      nom: personne.nom || '',
      prenom: personne.prenom || '',
      email: personne.email || '',
      telephone: personne.telephone || '',
      motDePasse: '',
      role: personne.role || 'Autres personnels',
      fonction: personne.fonction || '',
    })
    setErreur('')
    setMessage('')
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErreur('')
    setMessage('')

    if (!form.nom.trim() || !form.prenom.trim() || !form.email.trim()) {
      setErreur('Veuillez renseigner le nom, le prénom et l’adresse e-mail.')
      return
    }

    if (!editingId && form.motDePasse.length < 8) {
      setErreur('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }

    setEnregistrement(true)

    const donnees = {
      nom: form.nom.trim(),
      prenom: form.prenom.trim(),
      email: form.email.trim().toLowerCase(),
      telephone: form.telephone.trim(),
      role: form.role,
      fonction: form.fonction.trim(),
    }

    const requete = editingId
      ? api.put(`/personnel/${editingId}`, {
          ...donnees,
          actif:
            personnel.find((p) => obtenirId(p) === editingId)?.actif ?? true,
        })
      : api.post('/personnel', {
          ...donnees,
          motDePasse: form.motDePasse,
        })

    requete
      .then((response) => {
        setMessage(
          response.data?.message ||
            (editingId
              ? 'Membre modifié avec succès.'
              : 'Membre ajouté avec succès.')
        )
        setShowModal(false)
        setForm(emptyForm)
        setEditingId(null)
        chargerPersonnel()
      })
      .catch((error) => {
        setErreur(
          error.response?.data?.message ||
            'Une erreur est survenue lors de l’enregistrement.'
        )
      })
      .finally(() => {
        setEnregistrement(false)
      })
  }

  const supprimerPersonnel = (personne) => {
    const id = obtenirId(personne)

    if (!id) return

    if (
      !window.confirm(
        `Voulez-vous vraiment supprimer le compte de ${personne.prenom} ${personne.nom} ?`
      )
    ) {
      return
    }

    setActionId(id)
    setErreur('')
    setMessage('')

    api
      .delete(`/personnel/${id}`)
      .then((response) => {
        setMessage(response.data?.message || 'Compte supprimé avec succès.')
        chargerPersonnel()
      })
      .catch((error) => {
        setErreur(
          error.response?.data?.message ||
            'Impossible de supprimer ce compte.'
        )
      })
      .finally(() => {
        setActionId(null)
      })
  }

  const changerStatut = (personne) => {
    const id = obtenirId(personne)

    if (!id) return

    if (String(id) === String(idConnecte)) {
      setErreur('Vous ne pouvez pas désactiver votre propre compte.')
      return
    }

    const nouveauStatut = personne.actif ? 'désactiver' : 'activer'

    if (
      !window.confirm(
        `Voulez-vous vraiment ${nouveauStatut} le compte de ${personne.prenom} ${personne.nom} ?`
      )
    ) {
      return
    }

    setActionId(id)
    setErreur('')
    setMessage('')

    api
      .patch(`/personnel/${id}/statut`)
      .then((response) => {
        setMessage(response.data?.message || 'Statut modifié avec succès.')
        chargerPersonnel()
      })
      .catch((error) => {
        setErreur(
          error.response?.data?.message ||
            'Impossible de modifier le statut du compte.'
        )
      })
      .finally(() => {
        setActionId(null)
      })
  }

  const fermerModal = () => {
    if (enregistrement) return
    setShowModal(false)
    setEditingId(null)
    setForm(emptyForm)
    setErreur('')
  }

  const inputClass =
    'w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#F39A32] focus:ring-2 focus:ring-orange-100'

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#102D4F]">
            Gestion du personnel
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Gérez les comptes, les fonctions et les statuts du personnel.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={chargerPersonnel}
            disabled={chargement}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#102D4F] hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={chargement ? 'animate-spin' : ''}
            />
            Actualiser
          </button>

          <button
            onClick={ouvrirAjout}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#F39A32] px-5 py-3 text-sm font-semibold text-[#102D4F] hover:bg-orange-400"
          >
            <Plus size={18} />
            Ajouter un membre
          </button>
        </div>
      </div>

      {erreur && !showModal && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} className="shrink-0" />
          <p>{erreur}</p>
        </div>
      )}

      {message && !showModal && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Personnel total', value: personnel.length, icon: Users },
          { label: 'Comptes actifs', value: actifs, icon: UserCheck },
          { label: 'Comptes inactifs', value: inactifs, icon: UserX },
          {
            label: 'Fonctions disponibles',
            value: roles.length,
            icon: ShieldCheck,
          },
        ].map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <div className="rounded-lg bg-blue-50 p-2 text-[#102D4F]">
                  <Icon size={20} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#102D4F]">
                {item.value}
              </p>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-semibold text-[#102D4F]">
              Liste du personnel
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Consultez et gérez les comptes de votre établissement.
            </p>
          </div>

          <div className="relative w-full md:max-w-sm">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Rechercher un membre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F39A32]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-200 text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                <th className="px-4 py-4">Membre du personnel</th>
                <th className="px-4 py-4">Téléphone</th>
                <th className="px-4 py-4">Fonction</th>
                <th className="px-4 py-4">Statut</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {chargement ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-slate-500">
                    <RefreshCw
                      size={22}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Chargement du personnel...
                  </td>
                </tr>
              ) : filteredPersonnel.length > 0 ? (
                filteredPersonnel.map((person) => {
                  const id = obtenirId(person)
                  const estConnecte =
                    String(id) === String(idConnecte)

                  return (
                    <tr
                      key={id}
                      className="border-b border-slate-50 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-800">
                          {person.prenom} {person.nom}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {person.email}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-600">
                        {person.telephone || 'Non renseigné'}
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-[#102D4F]">
                          {person.role}
                        </div>
                        {person.fonction && (
                          <div className="mt-1 text-xs text-slate-500">
                            {person.fonction}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            person.actif
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {person.actif ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => changerStatut(person)}
                            disabled={actionId === id || estConnecte}
                            title={
                              estConnecte
                                ? 'Votre propre compte ne peut pas être désactivé'
                                : person.actif
                                  ? 'Désactiver le compte'
                                  : 'Activer le compte'
                            }
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#102D4F] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Power size={17} />
                          </button>
                          <button
                            onClick={() => ouvrirModification(person)}
                            title="Modifier"
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            onClick={() => supprimerPersonnel(person)}
                            disabled={actionId === id}
                            title="Supprimer"
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-40"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="py-10 text-center text-sm text-slate-500"
                  >
                    {search
                      ? 'Aucun membre ne correspond à votre recherche.'
                      : 'Aucun membre du personnel enregistré.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-orange-100 bg-orange-50 p-4 text-sm text-orange-800">
        <UserCog size={20} className="mt-0.5 shrink-0" />
        <p>
          La gestion du personnel est réservée à l’administrateur. Les
          modifications sont enregistrées directement dans la base de données.
        </p>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#102D4F]">
                  {editingId ? 'Modifier le membre' : 'Ajouter un membre'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Renseignez les informations du personnel.
                </p>
              </div>
              <button
                onClick={fermerModal}
                disabled={enregistrement}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {erreur && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="shrink-0" />
                <p>{erreur}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Nom
                  </label>
                  <input
                    required
                    value={form.nom}
                    onChange={(e) =>
                      setForm({ ...form, nom: e.target.value })
                    }
                    className={inputClass}
                    placeholder="Ex : Diallo"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Prénom
                  </label>
                  <input
                    required
                    value={form.prenom}
                    onChange={(e) =>
                      setForm({ ...form, prenom: e.target.value })
                    }
                    className={inputClass}
                    placeholder="Ex : Mamadou"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Adresse e-mail
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className={inputClass}
                  placeholder="exemple@senedu.sn"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Téléphone
                </label>
                <input
                  required
                  value={form.telephone}
                  onChange={(e) =>
                    setForm({ ...form, telephone: e.target.value })
                  }
                  className={inputClass}
                  placeholder="77 000 00 00"
                />
              </div>

              {!editingId && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Mot de passe
                  </label>
                  <input
                    required
                    type="password"
                    minLength={8}
                    autoComplete="new-password"
                    value={form.motDePasse}
                    onChange={(e) =>
                      setForm({ ...form, motDePasse: e.target.value })
                    }
                    className={inputClass}
                    placeholder="8 caractères minimum"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Rôle
                </label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value })
                  }
                  className={inputClass}
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Fonction / Poste occupé
                </label>
                <input
                  value={form.fonction}
                  onChange={(e) =>
                    setForm({ ...form, fonction: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Ex : Secrétaire administrative"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={fermerModal}
                  disabled={enregistrement}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={enregistrement}
                  className="flex items-center gap-2 rounded-lg bg-[#102D4F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1b426d] disabled:opacity-50"
                >
                  {enregistrement && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}
                  {enregistrement
                    ? 'Enregistrement...'
                    : editingId
                      ? 'Enregistrer'
                      : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
