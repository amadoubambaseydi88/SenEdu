
import { useState, useEffect, useCallback } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  GraduationCap,
  Users,
  BookOpen,
  Layers,
  RefreshCw,
} from 'lucide-react'
import api from '../../../services/api'

const emptyForm = {
  nom: '',
  description: '',
  duree: '',
  niveau: '',
  fraisInscription: '',
  fraisScolarite: '',
  statut: 'Active',
}

function obtenirUtilisateur() {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || 'null')
  } catch {
    return null
  }
}

export default function Formations() {
  const utilisateur = obtenirUtilisateur()
  const role = utilisateur?.role

  const peutAjouter = [
    'Administrateur',
    'Responsable pédagogique',
  ].includes(role)

  const peutModifier = peutAjouter
  const peutSupprimer = role === 'Administrateur'
  const peutGerer = peutAjouter || peutModifier || peutSupprimer

  const [formations, setFormations] = useState([])
  const [etudiants, setEtudiants] = useState([])
  const [form, setForm] = useState({ ...emptyForm })
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Chargement initial
  useEffect(() => {
    let actif = true

    Promise.all([
      api.get('/formations'),
      api.get('/etudiants'),
    ])
      .then(([formationsResponse, etudiantsResponse]) => {
        if (!actif) return

        setFormations(
          Array.isArray(formationsResponse.data?.formations)
            ? formationsResponse.data.formations
            : []
        )

        setEtudiants(
          Array.isArray(etudiantsResponse.data?.etudiants)
            ? etudiantsResponse.data.etudiants
            : []
        )
      })
      .catch((err) => {
        if (!actif) return

        setError(
          err.response?.data?.message ||
            'Impossible de charger les données.'
        )
      })
      .finally(() => {
        if (actif) setLoading(false)
      })

    return () => {
      actif = false
    }
  }, [])

  // Actualiser les données
  const chargerDonnees = useCallback(() => {
    setLoading(true)
    setError('')

    Promise.all([
      api.get('/formations'),
      api.get('/etudiants'),
    ])
      .then(([formationsResponse, etudiantsResponse]) => {
        setFormations(
          Array.isArray(formationsResponse.data?.formations)
            ? formationsResponse.data.formations
            : []
        )

        setEtudiants(
          Array.isArray(etudiantsResponse.data?.etudiants)
            ? etudiantsResponse.data.etudiants
            : []
        )
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            'Impossible de charger les données.'
        )
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  // Recherche
  const filtered = formations.filter((item) =>
    String(item.nom || '')
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  )

  // Nombre d'étudiants par formation
  function nombreEtudiants(nomFormation) {
    return etudiants.filter(
      (etudiant) =>
        String(etudiant.formation || '').toLowerCase() ===
        String(nomFormation || '').toLowerCase()
    ).length
  }

  // Modifier les champs
  function handleChange(e) {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Ouvrir le formulaire d'ajout
  function ouvrirFormulaire() {
    setForm({ ...emptyForm })
    setEditingId(null)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  // Fermer le formulaire
  function fermerFormulaire() {
    setShowForm(false)
    setEditingId(null)
    setForm({ ...emptyForm })
  }

  // Ajouter ou modifier une formation
  function handleSubmit(e) {
    e.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')
    setSaving(true)

    const donnees = {
      ...form,
      nom: form.nom.trim(),
      description: form.description.trim(),
      duree: form.duree.trim(),
      fraisInscription: Number(form.fraisInscription),
      fraisScolarite: Number(form.fraisScolarite),
    }

    const requete = editingId
      ? api.put(`/formations/${editingId}`, donnees)
      : api.post('/formations', donnees)

    requete
      .then((response) => {
        setSuccess(
          response.data?.message ||
            (editingId
              ? 'Formation modifiée avec succès.'
              : 'Formation ajoutée avec succès.')
        )

        fermerFormulaire()
        chargerDonnees()
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            "Une erreur est survenue lors de l'enregistrement."
        )
      })
      .finally(() => {
        setSaving(false)
      })
  }

  // Préparer la modification
  function handleEdit(item) {
    setForm({
      nom: item.nom || '',
      description: item.description || '',
      duree: item.duree || '',
      niveau: item.niveau || '',
      fraisInscription: item.fraisInscription ?? '',
      fraisScolarite: item.fraisScolarite ?? '',
      statut: item.statut || 'Active',
    })

    setEditingId(item._id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  // Supprimer une formation
  function handleDelete(id) {
    if (deletingId) return

    const confirmation = window.confirm(
      'Voulez-vous vraiment supprimer cette formation ?'
    )

    if (!confirmation) return

    setError('')
    setSuccess('')
    setDeletingId(id)

    api.delete(`/formations/${id}`)
      .then((response) => {
        setSuccess(
          response.data?.message || 'Formation supprimée avec succès.'
        )
        chargerDonnees()
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            'Impossible de supprimer cette formation.'
        )
      })
      .finally(() => {
        setDeletingId(null)
      })
  }

  const totalEtudiants = etudiants.length

  const formationsActives = formations.filter(
    (item) => item.statut === 'Active'
  ).length

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102D4F] text-white">
            <GraduationCap size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#102D4F]">
              Gestion des formations
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Gérez les formations proposées par votre établissement.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={chargerDonnees}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border bg-white px-3 py-3 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            title="Actualiser"
          >
            <RefreshCw
              size={18}
              className={loading ? 'animate-spin' : ''}
            />
          </button>

          {peutAjouter && (
            <button
              type="button"
              onClick={ouvrirFormulaire}
              className="flex items-center gap-2 rounded-lg bg-[#F39A32] px-4 py-3 text-sm font-semibold text-[#102D4F] hover:bg-orange-400"
            >
              <Plus size={18} />
              Nouvelle formation
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total formations</p>
              <p className="mt-2 text-2xl font-bold text-[#102D4F]">
                {formations.length}
              </p>
            </div>
            <BookOpen size={25} className="text-blue-700" />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Formations actives</p>
              <p className="mt-2 text-2xl font-bold text-green-600">
                {formationsActives}
              </p>
            </div>
            <Layers size={25} className="text-green-600" />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Étudiants inscrits</p>
              <p className="mt-2 text-2xl font-bold text-[#102D4F]">
                {totalEtudiants}
              </p>
            </div>
            <Users size={25} className="text-orange-600" />
          </div>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#102D4F]">
                {editingId ? 'Modifier une formation' : 'Nouvelle formation'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Renseignez les informations de la formation.
              </p>
            </div>

            <button
              type="button"
              onClick={fermerFormulaire}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Fermer le formulaire"
            >
              <X size={21} />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <input
              required
              name="nom"
              placeholder="Nom de la formation"
              value={form.nom}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <select
              required
              name="niveau"
              value={form.niveau}
              onChange={handleChange}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="">Sélectionner le niveau</option>
              <option value="Licence">Licence</option>
              <option value="Master">Master</option>
              <option value="Doctorat">Doctorat</option>
              <option value="Formation professionnelle">
                Formation professionnelle
              </option>
            </select>

            <input
              required
              name="duree"
              placeholder="Durée (ex : 3 ans)"
              value={form.duree}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="description"
              placeholder="Description de la formation"
              value={form.description}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <div>
              <label className="mb-1 block text-sm text-slate-600">
                Frais d'inscription (FCFA)
              </label>
              <input
                required
                type="number"
                min="0"
                name="fraisInscription"
                value={form.fraisInscription}
                onChange={handleChange}
                placeholder="Ex : 50000"
                className="w-full rounded-lg border p-3 outline-none focus:border-[#F39A32]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-600">
                Frais de scolarité (FCFA)
              </label>
              <input
                required
                type="number"
                min="0"
                name="fraisScolarite"
                value={form.fraisScolarite}
                onChange={handleChange}
                placeholder="Ex : 350000"
                className="w-full rounded-lg border p-3 outline-none focus:border-[#F39A32]"
              />
            </div>

            <select
              name="statut"
              value={form.statut}
              onChange={handleChange}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#102D4F] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? 'Enregistrement...'
                  : editingId
                    ? 'Enregistrer les modifications'
                    : 'Enregistrer la formation'}
              </button>

              <button
                type="button"
                onClick={fermerFormulaire}
                disabled={saving}
                className="rounded-lg border px-5 py-3 text-sm text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tableau */}
      <div className="rounded-xl border bg-white p-5">
        <div className="mb-5 flex items-center gap-3 rounded-lg border px-3">
          <Search size={19} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une formation..."
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Formation</th>
                <th className="p-4">Niveau</th>
                <th className="p-4">Durée</th>
                <th className="p-4">Étudiants</th>
                <th className="p-4">Statut</th>
                {peutGerer && <th className="p-4">Actions</th>}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={peutGerer ? 6 : 5}
                    className="p-10 text-center text-slate-500"
                  >
                    Chargement des formations...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={peutGerer ? 6 : 5}
                    className="p-10 text-center text-slate-500"
                  >
                    <BookOpen size={32} className="mx-auto mb-2 text-slate-300" />
                    Aucune formation trouvée.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item._id} className="border-t hover:bg-slate-50">
                    <td className="p-4 font-medium text-[#102D4F]">
                      {item.nom}
                    </td>

                    <td className="p-4">{item.niveau}</td>
                    <td className="p-4">{item.duree}</td>
                    <td className="p-4">{nombreEtudiants(item.nom)}</td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.statut === 'Active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {item.statut || 'Active'}
                      </span>
                    </td>

                    {peutGerer && (
                      <td className="p-4">
                        <div className="flex gap-3">
                          {peutModifier && (
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                              title="Modifier"
                            >
                              <Pencil size={18} />
                            </button>
                          )}

                          {peutSupprimer && (
                            <button
                              type="button"
                              onClick={() => handleDelete(item._id)}
                              disabled={deletingId === item._id}
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                              title="Supprimer"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
