
import { useState, useEffect, useCallback } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ClipboardCheck,
  UserCheck,
  UserX,
  Clock,
  CheckCircle,
} from 'lucide-react'
import api from '../../../services/api'

const statuts = ['Présent', 'Absent', 'Retard', 'Justifié']

const initialForm = {
  etudiant: '',
  classe: '',
  date: new Date().toLocaleDateString('en-CA'),
  statut: 'Présent',
  remarque: '',
}

const obtenirUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || '{}')
  } catch {
    return {}
  }
}

const formaterDateInput = (date) => {
  if (!date) return ''

  const valeur = new Date(date)

  if (Number.isNaN(valeur.getTime())) return ''

  const annee = valeur.getFullYear()
  const mois = String(valeur.getMonth() + 1).padStart(2, '0')
  const jour = String(valeur.getDate()).padStart(2, '0')

  return `${annee}-${mois}-${jour}`
}

const Presences = () => {
  const utilisateur = obtenirUtilisateur()
  const role = utilisateur.role || ''

  const estAdmin = role === 'Administrateur'
  const peutModifier = [
    'Administrateur',
    'Responsable pédagogique',
    'Enseignant',
  ].includes(role)

  const [presences, setPresences] = useState([])
  const [etudiants, setEtudiants] = useState([])
  const [classes, setClasses] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const chargerDonnees = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [presencesRes, etudiantsRes, classesRes] =
        await Promise.all([
          api.get('/presences'),
          api.get('/etudiants'),
          api.get('/classes'),
        ])

      setPresences(
        Array.isArray(presencesRes.data?.presences)
          ? presencesRes.data.presences
          : []
      )

      setEtudiants(
        Array.isArray(etudiantsRes.data?.etudiants)
          ? etudiantsRes.data.etudiants
          : []
      )

      setClasses(
        Array.isArray(classesRes.data?.classes)
          ? classesRes.data.classes
          : []
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de charger les données.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // Chargement initial différé pour éviter setState directement dans l'effet.
  useEffect(() => {
    const timer = setTimeout(() => {
      chargerDonnees()
    }, 0)

    return () => clearTimeout(timer)
  }, [chargerDonnees])

  const etudiantSelectionne = etudiants.find(
    (etudiant) => etudiant._id === form.etudiant
  )

  const classeEtudiantId =
    typeof etudiantSelectionne?.classe === 'object'
      ? etudiantSelectionne?.classe?._id
      : etudiantSelectionne?.classe

  const classesDisponibles = classes.filter(
    (classe) => String(classe._id) === String(classeEtudiantId)
  )

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'etudiant' ? { classe: '' } : {}),
    }))
  }

  const ouvrirAjout = () => {
    setEditingId(null)
    setForm({ ...initialForm })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const ouvrirModification = (presence) => {
    setEditingId(presence._id)

    setForm({
      etudiant: presence.etudiant?._id || '',
      classe: presence.classe?._id || '',
      date: formaterDateInput(presence.date),
      statut: presence.statut || 'Présent',
      remarque: presence.remarque || '',
    })

    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const fermerFormulaire = () => {
    setShowForm(false)
    setEditingId(null)
    setForm({ ...initialForm })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.etudiant || !form.classe || !form.date) {
      setError('Veuillez remplir tous les champs obligatoires.')
      return
    }

    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const donnees = {
        etudiant: form.etudiant,
        classe: form.classe,
        date: form.date,
        statut: form.statut,
        remarque: form.remarque.trim(),
      }

      if (editingId) {
        await api.put(`/presences/${editingId}`, donnees)
        setSuccess('Présence modifiée avec succès.')
      } else {
        await api.post('/presences', donnees)
        setSuccess('Présence enregistrée avec succès.')
      }

      fermerFormulaire()
      await chargerDonnees()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Une erreur est survenue lors de l'enregistrement."
      )
    } finally {
      setSaving(false)
    }
  }

  const supprimerPresence = async (id) => {
    if (!window.confirm('Voulez-vous supprimer cette présence ?')) {
      return
    }

    setError('')
    setSuccess('')
    setDeletingId(id)

    try {
      await api.delete(`/presences/${id}`)
      setSuccess('Présence supprimée avec succès.')
      await chargerDonnees()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de supprimer cette présence.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const presencesFiltrees = presences.filter((presence) => {
    const nomEtudiant = `${presence.etudiant?.prenom || ''} ${
      presence.etudiant?.nom || ''
    }`.toLowerCase()

    const nomClasse = presence.classe?.nom?.toLowerCase() || ''
    const recherche = search.toLowerCase()

    return (
      nomEtudiant.includes(recherche) ||
      nomClasse.includes(recherche) ||
      presence.statut?.toLowerCase().includes(recherche)
    )
  })

  const totalPresents = presences.filter(
    (p) => p.statut === 'Présent'
  ).length

  const totalAbsents = presences.filter(
    (p) => p.statut === 'Absent'
  ).length

  const totalRetards = presences.filter(
    (p) => p.statut === 'Retard'
  ).length

  const totalJustifies = presences.filter(
    (p) => p.statut === 'Justifié'
  ).length

  const badgeStatut = (statut) => {
    const couleurs = {
      Présent: 'bg-green-100 text-green-700',
      Absent: 'bg-red-100 text-red-700',
      Retard: 'bg-orange-100 text-orange-700',
      Justifié: 'bg-blue-100 text-blue-700',
    }

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          couleurs[statut] || 'bg-gray-100 text-gray-700'
        }`}
      >
        {statut || 'Non défini'}
      </span>
    )
  }

  const formaterDate = (date) => {
    if (!date) return '-'

    const valeur = new Date(date)

    if (Number.isNaN(valeur.getTime())) return '-'

    return valeur.toLocaleDateString('fr-FR')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102D4F]">
            Gestion des présences
          </h1>
          <p className="text-gray-500 mt-1">
            Suivi des présences et absences des étudiants.
          </p>
        </div>

        {peutModifier && (
          <button
            onClick={ouvrirAjout}
            className="flex items-center justify-center gap-2 bg-[#102D4F] text-white px-4 py-3 rounded-lg hover:bg-[#183e68]"
          >
            <Plus size={18} />
            Enregistrer une présence
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 text-green-700 p-3 rounded-lg">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-gray-500 text-sm">Total présences</p>
            <ClipboardCheck className="text-[#102D4F]" />
          </div>
          <p className="text-2xl font-bold mt-3">{presences.length}</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-gray-500 text-sm">Présents</p>
            <UserCheck className="text-green-600" />
          </div>
          <p className="text-2xl font-bold mt-3">{totalPresents}</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-gray-500 text-sm">Absents</p>
            <UserX className="text-red-600" />
          </div>
          <p className="text-2xl font-bold mt-3">{totalAbsents}</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-gray-500 text-sm">Retards</p>
            <Clock className="text-orange-500" />
          </div>
          <p className="text-2xl font-bold mt-3">{totalRetards}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-5">
          <h2 className="font-semibold text-[#102D4F] text-lg">
            Liste des présences
          </h2>

          <div className="relative">
            <Search
              className="absolute left-3 top-3 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Rechercher un étudiant ou une classe..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 rounded-lg pl-10 pr-4 py-2 w-full sm:w-72 outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-8">
            Chargement des présences...
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-3 px-3">Étudiant</th>
                  <th className="py-3 px-3">Classe</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Statut</th>
                  <th className="py-3 px-3">Remarque</th>
                  {(peutModifier || estAdmin) && (
                    <th className="py-3 px-3 text-right">Actions</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {presencesFiltrees.map((presence) => (
                  <tr
                    key={presence._id}
                    className="border-b last:border-0 hover:bg-gray-50"
                  >
                    <td className="py-3 px-3 font-medium text-gray-800">
                      {presence.etudiant
                        ? `${presence.etudiant.prenom || ''} ${presence.etudiant.nom || ''}`
                        : 'Étudiant inconnu'}
                    </td>

                    <td className="py-3 px-3">
                      {presence.classe?.nom || '-'}
                    </td>

                    <td className="py-3 px-3">
                      {formaterDate(presence.date)}
                    </td>

                    <td className="py-3 px-3">
                      {badgeStatut(presence.statut)}
                    </td>

                    <td className="py-3 px-3 text-gray-500">
                      {presence.remarque || '-'}
                    </td>

                    {(peutModifier || estAdmin) && (
                      <td className="py-3 px-3">
                        <div className="flex justify-end gap-2">
                          {peutModifier && (
                            <button
                              onClick={() => ouvrirModification(presence)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                              title="Modifier"
                            >
                              <Pencil size={17} />
                            </button>
                          )}

                          {estAdmin && (
                            <button
                              onClick={() => supprimerPresence(presence._id)}
                              disabled={deletingId === presence._id}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                              title="Supprimer"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}

                {presencesFiltrees.length === 0 && (
                  <tr>
                    <td
                      colSpan={peutModifier || estAdmin ? 6 : 5}
                      className="text-center py-8 text-gray-400"
                    >
                      Aucune présence trouvée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="text-sm text-blue-700 bg-blue-50 p-3 rounded-lg">
        <CheckCircle size={16} className="inline mr-2" />
        Présences justifiées : {totalJustifies}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-lg font-bold text-[#102D4F]">
                {editingId
                  ? 'Modifier une présence'
                  : 'Enregistrer une présence'}
              </h2>

              <button
                onClick={fermerFormulaire}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label
                  htmlFor="etudiant"
                  className="block text-sm font-medium mb-2"
                >
                  Étudiant *
                </label>

                <select
                  id="etudiant"
                  name="etudiant"
                  value={form.etudiant}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Sélectionner un étudiant</option>

                  {etudiants.map((etudiant) => (
                    <option key={etudiant._id} value={etudiant._id}>
                      {etudiant.prenom} {etudiant.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="classe"
                  className="block text-sm font-medium mb-2"
                >
                  Classe *
                </label>

                <select
                  id="classe"
                  name="classe"
                  value={form.classe}
                  onChange={handleChange}
                  required
                  disabled={!form.etudiant}
                  className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                >
                  <option value="">Sélectionner une classe</option>

                  {classesDisponibles.map((classe) => (
                    <option key={classe._id} value={classe._id}>
                      {classe.nom}
                    </option>
                  ))}
                </select>

                {form.etudiant && classesDisponibles.length === 0 && (
                  <p className="text-sm text-orange-600 mt-2">
                    Cet étudiant n'est associé à aucune classe valide.
                    Vérifie son affectation dans le module Étudiants.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="date"
                  className="block text-sm font-medium mb-2"
                >
                  Date *
                </label>

                <input
                  id="date"
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="statut"
                  className="block text-sm font-medium mb-2"
                >
                  Statut *
                </label>

                <select
                  id="statut"
                  name="statut"
                  value={form.statut}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {statuts.map((statut) => (
                    <option key={statut} value={statut}>
                      {statut}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="remarque"
                  className="block text-sm font-medium mb-2"
                >
                  Remarque
                </label>

                <textarea
                  id="remarque"
                  name="remarque"
                  value={form.remarque}
                  onChange={handleChange}
                  rows="3"
                  maxLength="500"
                  placeholder="Ajouter une remarque (facultatif)"
                  className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={fermerFormulaire}
                  disabled={saving}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#102D4F] text-white rounded-lg hover:bg-[#183e68] disabled:opacity-50"
                >
                  {saving
                    ? 'Enregistrement...'
                    : editingId
                      ? 'Enregistrer les modifications'
                      : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Presences
