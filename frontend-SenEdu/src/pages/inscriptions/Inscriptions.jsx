
import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ClipboardList,
} from 'lucide-react'
import api from '../../services/api'

const emptyForm = {
  nom: '',
  telephone: '',
  formation: '',
  date: '',
  statut: 'En attente',
}

const obtenirDateLocale = (date) => {
  if (!date) return ''

  const valeur = new Date(date)

  if (Number.isNaN(valeur.getTime())) return ''

  const annee = valeur.getFullYear()
  const mois = String(valeur.getMonth() + 1).padStart(2, '0')
  const jour = String(valeur.getDate()).padStart(2, '0')

  return `${annee}-${mois}-${jour}`
}

export default function Inscriptions() {
  const [inscriptions, setInscriptions] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let actif = true

    api.get('/inscriptions')
      .then((response) => {
        if (!actif) return

        const donnees = response.data?.inscriptions

        if (!Array.isArray(donnees)) {
          throw new Error('Les données des inscriptions sont invalides.')
        }

        setInscriptions(donnees)
      })
      .catch((err) => {
        if (!actif) return

        setError(
          err.response?.data?.message ||
          err.message ||
          'Impossible de récupérer les inscriptions.'
        )
      })
      .finally(() => {
        if (actif) setLoading(false)
      })

    return () => {
      actif = false
    }
  }, [])

  const filtered = inscriptions.filter((item) => {
    const recherche = search.toLowerCase()

    return [
      item.nom,
      item.telephone,
      item.formation,
      item.statut,
    ].some((valeur) =>
      String(valeur || '').toLowerCase().includes(recherche)
    )
  })

  const total = inscriptions.length

  const validees = inscriptions.filter(
    (item) => item.statut === 'Validée'
  ).length

  const enAttente = inscriptions.filter(
    (item) => item.statut === 'En attente'
  ).length

  function handleChange(e) {
    const { name, value } = e.target

    setForm((ancienneForm) => ({
      ...ancienneForm,
      [name]: value,
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (saving) return

    setSaving(true)
    setError('')

    const requete = editingId
      ? api.put(`/inscriptions/${editingId}`, form)
      : api.post('/inscriptions', form)

    requete
      .then((response) => {
        const inscription = response.data?.inscription

        if (!inscription) {
          throw new Error(
            "Le serveur n'a pas retourné l'inscription enregistrée."
          )
        }

        if (editingId) {
          setInscriptions((ancienneListe) =>
            ancienneListe.map((item) =>
              item._id === editingId ? inscription : item
            )
          )
        } else {
          setInscriptions((ancienneListe) => [
            inscription,
            ...ancienneListe,
          ])
        }

        setForm(emptyForm)
        setEditingId(null)
        setShowForm(false)
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Erreur lors de l'enregistrement de l'inscription."
        )
      })
      .finally(() => {
        setSaving(false)
      })
  }

  function handleEdit(item) {
    setForm({
      nom: item.nom || '',
      telephone: item.telephone || '',
      formation: item.formation || '',
      date: obtenirDateLocale(item.date),
      statut: item.statut || 'En attente',
    })

    setEditingId(item._id)
    setShowForm(true)
    setError('')
  }

  function handleDelete(id) {
    if (deletingId) return

    const confirmation = window.confirm(
      'Voulez-vous vraiment supprimer cette inscription ?'
    )

    if (!confirmation) return

    setError('')
    setDeletingId(id)

    api.delete(`/inscriptions/${id}`)
      .then(() => {
        setInscriptions((ancienneListe) =>
          ancienneListe.filter((item) => item._id !== id)
        )
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
          "Erreur lors de la suppression de l'inscription."
        )
      })
      .finally(() => {
        setDeletingId(null)
      })
  }

  function ouvrirNouvelleInscription() {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setShowForm(true)
  }

  function fermerFormulaire() {
    if (saving) return

    setForm(emptyForm)
    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102D4F]">
            Gestion des inscriptions
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Gérez les dossiers d'inscription de votre établissement.
          </p>
        </div>

        <button
          type="button"
          onClick={ouvrirNouvelleInscription}
          className="flex items-center gap-2 rounded-lg bg-[#F39A32] px-4 py-3 text-sm font-semibold text-[#102D4F] transition hover:bg-orange-400"
        >
          <Plus size={18} />
          Nouvelle inscription
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total des dossiers</p>
          <p className="mt-2 text-2xl font-bold text-[#102D4F]">
            {total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">
            Inscriptions validées
          </p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {validees}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">En attente</p>
          <p className="mt-2 text-2xl font-bold text-orange-500">
            {enAttente}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-semibold text-[#102D4F]">
              {editingId
                ? 'Modifier une inscription'
                : 'Nouvelle inscription'}
            </h2>

            <button
              type="button"
              onClick={fermerFormulaire}
              disabled={saving}
              aria-label="Fermer"
              className="text-slate-500 hover:text-red-600 disabled:opacity-50"
            >
              <X size={21} />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Nom complet de l'étudiant
              </label>
              <input
                name="nom"
                required
                value={form.nom}
                onChange={handleChange}
                placeholder="Nom complet de l'étudiant"
                className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-[#F39A32]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Téléphone
              </label>
              <input
                name="telephone"
                type="tel"
                required
                value={form.telephone}
                onChange={handleChange}
                placeholder="Numéro de téléphone"
                className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-[#F39A32]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Formation demandée
              </label>
              <input
                name="formation"
                required
                value={form.formation}
                onChange={handleChange}
                placeholder="Formation demandée"
                className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-[#F39A32]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Date d'inscription
              </label>
              <input
                name="date"
                type="date"
                required
                value={form.date}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-[#F39A32]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Statut
              </label>
              <select
                name="statut"
                value={form.statut}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-white p-3 outline-none focus:border-[#F39A32]"
              >
                <option value="En attente">En attente</option>
                <option value="Validée">Validée</option>
                <option value="Refusée">Refusée</option>
              </select>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#102D4F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? 'Enregistrement...'
                  : editingId
                    ? 'Enregistrer les modifications'
                    : "Enregistrer l'inscription"}
              </button>

              <button
                type="button"
                onClick={fermerFormulaire}
                disabled={saving}
                className="rounded-lg border border-slate-200 px-5 py-3 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex items-center gap-3 rounded-lg border border-slate-200 px-3">
          <Search size={19} className="text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un étudiant..."
            aria-label="Rechercher une inscription"
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Chargement des inscriptions...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Étudiant</th>
                  <th className="p-4">Téléphone</th>
                  <th className="p-4">Formation</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Statut</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr key={item._id} className="border-t border-slate-100">
                    <td className="p-4 font-medium text-[#102D4F]">
                      {item.nom || '-'}
                    </td>

                    <td className="p-4">{item.telephone || '-'}</td>

                    <td className="p-4">{item.formation || '-'}</td>

                    <td className="p-4">
                      {item.date
                        ? new Date(item.date).toLocaleDateString('fr-FR')
                        : '-'}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.statut === 'Validée'
                            ? 'bg-green-100 text-green-700'
                            : item.statut === 'Refusée'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-orange-100 text-orange-700'
                        }`}
                      >
                        {item.statut || 'En attente'}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          title="Modifier"
                          aria-label={`Modifier l'inscription de ${item.nom}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          disabled={deletingId === item._id}
                          title="Supprimer"
                          aria-label={`Supprimer l'inscription de ${item.nom}`}
                          className="text-red-600 hover:text-red-800 disabled:opacity-40"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-8 text-center text-slate-500"
                    >
                      <ClipboardList className="mx-auto mb-2" />
                      Aucune inscription trouvée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Les inscriptions sont enregistrées dans la base de données SenEdu.
      </p>
    </div>
  )
}
