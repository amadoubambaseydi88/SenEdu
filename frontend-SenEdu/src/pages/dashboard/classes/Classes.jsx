
import { useState, useEffect, useCallback } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  School,
  Users,
  GraduationCap,
  RefreshCw,
} from 'lucide-react'
import api from '../../../services/api'

const emptyForm = {
  nom: '',
  formation: '',
  niveau: '',
  anneeScolaire: '2026-2027',
  capacite: '',
}

const lireUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || '{}')
  } catch {
    return {}
  }
}

export default function Classes() {
  const utilisateur = lireUtilisateur()
  const estAdmin = utilisateur.role === 'Administrateur'
  const peutModifier = [
    'Administrateur',
    'Responsable pédagogique',
  ].includes(utilisateur.role)

  const [classes, setClasses] = useState([])
  const [formations, setFormations] = useState([])
  const [etudiants, setEtudiants] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const chargerDonnees = useCallback(() => {
    setLoading(true)
    setError('')

    return Promise.all([
      api.get('/classes'),
      api.get('/formations'),
      api.get('/etudiants'),
    ])
      .then(([classesResponse, formationsResponse, etudiantsResponse]) => {
        setClasses(
          Array.isArray(classesResponse.data.classes)
            ? classesResponse.data.classes
            : []
        )
        setFormations(
          Array.isArray(formationsResponse.data.formations)
            ? formationsResponse.data.formations
            : []
        )
        setEtudiants(
          Array.isArray(etudiantsResponse.data.etudiants)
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

  useEffect(() => {
    const timer = setTimeout(() => {
      chargerDonnees()
    }, 0)

    return () => clearTimeout(timer)
  }, [chargerDonnees])

  const filtered = classes.filter((item) => {
    const nomFormation =
      typeof item.formation === 'object'
        ? item.formation?.nom || ''
        : item.formation || ''

    const recherche = search.toLowerCase().trim()

    return (
      String(item.nom || '').toLowerCase().includes(recherche) ||
      String(nomFormation).toLowerCase().includes(recherche) ||
      String(item.niveau || '').toLowerCase().includes(recherche) ||
      String(item.anneeScolaire || '').toLowerCase().includes(recherche)
    )
  })

  function nombreEtudiants(nomClasse) {
    return etudiants.filter((etudiant) => {
      const classeEtudiant =
        typeof etudiant.classe === 'object'
          ? etudiant.classe?.nom || ''
          : etudiant.classe || ''

      return (
        String(classeEtudiant).toLowerCase() ===
        String(nomClasse || '').toLowerCase()
      )
    }).length
  }

  function handleChange(e) {
    const { name, value } = e.target

    setForm((ancienForm) => ({
      ...ancienForm,
      [name]: value,
    }))
  }

  function ouvrirNouveauFormulaire() {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function handleEdit(item) {
    setForm({
      nom: item.nom || '',
      formation:
        typeof item.formation === 'object'
          ? item.formation?._id || ''
          : item.formation || '',
      niveau: item.niveau || '',
      anneeScolaire: item.anneeScolaire || '',
      capacite: item.capacite ?? '',
    })

    setEditingId(item._id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  function fermerFormulaire() {
    setShowForm(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!peutModifier) {
      setError("Vous n'avez pas l'autorisation de modifier les classes.")
      return
    }

    const donnees = {
      nom: form.nom.trim(),
      formation: form.formation,
      niveau: form.niveau,
      anneeScolaire: form.anneeScolaire.trim(),
      capacite: Number(form.capacite),
    }

    if (
      !donnees.nom ||
      !donnees.formation ||
      !donnees.niveau ||
      !donnees.anneeScolaire ||
      !Number.isInteger(donnees.capacite) ||
      donnees.capacite < 1
    ) {
      setError('Veuillez renseigner correctement tous les champs.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const requete = editingId
      ? api.put(`/classes/${editingId}`, donnees)
      : api.post('/classes', donnees)

    requete
      .then((response) => {
        setSuccess(
          response.data.message || 'Classe enregistrée avec succès.'
        )
        fermerFormulaire()
        return chargerDonnees()
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
          'Erreur lors de l’enregistrement de la classe.'
        )
      })
      .finally(() => {
        setSaving(false)
      })
  }

  function handleDelete(id) {
    if (!estAdmin) {
      setError('Seul un administrateur peut supprimer une classe.')
      return
    }

    if (!window.confirm('Voulez-vous vraiment supprimer cette classe ?')) {
      return
    }

    setDeletingId(id)
    setError('')
    setSuccess('')

    api.delete(`/classes/${id}`)
      .then((response) => {
        setSuccess(
          response.data.message || 'Classe supprimée avec succès.'
        )
        return chargerDonnees()
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
          'Impossible de supprimer cette classe.'
        )
      })
      .finally(() => {
        setDeletingId(null)
      })
  }

  const totalEtudiants = etudiants.length

  const totalCapacite = classes.reduce(
    (total, item) => total + Number(item.capacite || 0),
    0
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102D4F] text-white">
            <School size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#102D4F]">
              Gestion des classes
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Organisez les classes et leurs effectifs.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={chargerDonnees}
            disabled={loading}
            className="rounded-lg border bg-white p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            title="Actualiser"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>

          {peutModifier && (
            <button
              type="button"
              onClick={ouvrirNouveauFormulaire}
              className="flex items-center gap-2 rounded-lg bg-[#F39A32] px-4 py-3 text-sm font-semibold text-[#102D4F] hover:bg-orange-400"
            >
              <Plus size={18} />
              Nouvelle classe
            </button>
          )}
        </div>
      </div>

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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total classes</p>
          <p className="mt-2 text-2xl font-bold text-[#102D4F]">
            {classes.length}
          </p>
          <School size={22} className="mt-2 text-blue-700" />
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total étudiants</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {totalEtudiants}
          </p>
          <Users size={22} className="mt-2 text-green-600" />
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Capacité totale</p>
          <p className="mt-2 text-2xl font-bold text-[#102D4F]">
            {totalCapacite}
          </p>
          <GraduationCap size={22} className="mt-2 text-orange-600" />
        </div>
      </div>

      {showForm && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#102D4F]">
                {editingId ? 'Modifier une classe' : 'Nouvelle classe'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Renseignez les informations de la classe.
              </p>
            </div>

            <button
              type="button"
              onClick={fermerFormulaire}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              title="Fermer"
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
              placeholder="Nom de la classe (ex : GL-M2-A)"
              value={form.nom}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <select
              required
              name="formation"
              value={form.formation}
              onChange={handleChange}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="">Sélectionner une formation</option>
              {formations.map((formation) => (
                <option key={formation._id} value={formation._id}>
                  {formation.nom}
                </option>
              ))}
            </select>

            <select
              required
              name="niveau"
              value={form.niveau}
              onChange={handleChange}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="">Sélectionner le niveau</option>
              <option value="Licence 1">Licence 1</option>
              <option value="Licence 2">Licence 2</option>
              <option value="Licence 3">Licence 3</option>
              <option value="Master 1">Master 1</option>
              <option value="Master 2">Master 2</option>
              <option value="Doctorat">Doctorat</option>
            </select>

            <input
              required
              name="anneeScolaire"
              placeholder="Année académique (ex : 2026-2027)"
              value={form.anneeScolaire}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <div>
              <label className="mb-1 block text-sm text-slate-600">
                Capacité maximale de la classe
              </label>
              <input
                required
                type="number"
                min="1"
                step="1"
                name="capacite"
                placeholder="Ex : 40"
                value={form.capacite}
                onChange={handleChange}
                className="w-full rounded-lg border p-3 outline-none focus:border-[#F39A32]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#102D4F] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
              >
                {saving
                  ? 'Enregistrement...'
                  : editingId
                    ? 'Enregistrer les modifications'
                    : 'Enregistrer la classe'}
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

      <div className="rounded-xl border bg-white p-5">
        <div className="mb-5 flex items-center gap-3 rounded-lg border px-3">
          <Search size={19} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une classe..."
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Classe</th>
                <th className="p-4">Formation</th>
                <th className="p-4">Niveau</th>
                <th className="p-4">Année</th>
                <th className="p-4">Étudiants</th>
                <th className="p-4">Capacité</th>
                {peutModifier && <th className="p-4">Actions</th>}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={peutModifier ? 7 : 6}
                    className="p-10 text-center text-slate-500"
                  >
                    Chargement des classes...
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr
                    key={item._id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="p-4 font-semibold text-[#102D4F]">
                      {item.nom}
                    </td>

                    <td className="p-4">
                      {typeof item.formation === 'object'
                        ? item.formation?.nom || '—'
                        : item.formation || '—'}
                    </td>

                    <td className="p-4">{item.niveau || '—'}</td>
                    <td className="p-4">{item.anneeScolaire || '—'}</td>
                    <td className="p-4">{nombreEtudiants(item.nom)}</td>
                    <td className="p-4">{item.capacite ?? '—'}</td>

                    {peutModifier && (
                      <td className="p-4">
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            title="Modifier"
                          >
                            <Pencil size={18} />
                          </button>

                          {estAdmin && (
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
              ) : (
                <tr>
                  <td
                    colSpan={peutModifier ? 7 : 6}
                    className="p-10 text-center text-slate-500"
                  >
                    <School size={32} className="mx-auto mb-2 text-slate-300" />
                    Aucune classe trouvée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
