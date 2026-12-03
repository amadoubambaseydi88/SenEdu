
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Award,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  RefreshCw,
} from 'lucide-react'
import api from '../../../services/api'

const obtenirUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || '{}')
  } catch {
    return {}
  }
}

const obtenirDateLocale = (date = new Date()) => {
  const valeur = new Date(date)
  const annee = valeur.getFullYear()
  const mois = String(valeur.getMonth() + 1).padStart(2, '0')
  const jour = String(valeur.getDate()).padStart(2, '0')
  return `${annee}-${mois}-${jour}`
}

const formaterDateInput = (date) => {
  if (!date) return ''
  const valeur = new Date(date)
  if (Number.isNaN(valeur.getTime())) return ''
  return obtenirDateLocale(valeur)
}

const afficherDate = (date) => {
  if (!date) return '—'
  const valeur = new Date(date)
  if (Number.isNaN(valeur.getTime())) return '—'
  return valeur.toLocaleDateString('fr-FR')
}

const afficherNom = (personne) => {
  if (!personne) return 'Non renseigné'
  return `${personne.prenom || ''} ${personne.nom || ''}`.trim() || 'Non renseigné'
}

const emptyForm = {
  etudiant: '',
  formation: '',
  classe: '',
  matiere: '',
  note: '',
  coefficient: 1,
  typeEvaluation: 'Devoir',
  dateEvaluation: obtenirDateLocale(),
  appreciation: '',
}

export default function Notes() {
  const utilisateur = obtenirUtilisateur()
  const role = utilisateur.role || ''

  const estAdmin = role === 'Administrateur'
  const peutModifier = [
    'Administrateur',
    'Responsable pédagogique',
    'Enseignant',
  ].includes(role)

  const [notes, setNotes] = useState([])
  const [etudiants, setEtudiants] = useState([])
  const [formations, setFormations] = useState([])
  const [classes, setClasses] = useState([])
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const chargerDonnees = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [
        notesResponse,
        etudiantsResponse,
        formationsResponse,
        classesResponse,
      ] = await Promise.all([
        api.get('/notes'),
        api.get('/etudiants'),
        api.get('/formations'),
        api.get('/classes'),
      ])

      setNotes(Array.isArray(notesResponse.data?.notes) ? notesResponse.data.notes : [])
      setEtudiants(Array.isArray(etudiantsResponse.data?.etudiants) ? etudiantsResponse.data.etudiants : [])
      setFormations(Array.isArray(formationsResponse.data?.formations) ? formationsResponse.data.formations : [])
      setClasses(Array.isArray(classesResponse.data?.classes) ? classesResponse.data.classes : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de charger les données des notes.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // Chargement différé pour éviter react-hooks/set-state-in-effect.
  useEffect(() => {
    const timer = setTimeout(() => {
      chargerDonnees()
    }, 0)

    return () => clearTimeout(timer)
  }, [chargerDonnees])

  const classesDisponibles = classes.filter((classe) => {
    if (!form.formation) return true

    const formationId =
      classe.formation?._id || classe.formation

    return String(formationId) === String(form.formation)
  })

  const notesFiltrees = notes.filter((note) => {
    const recherche = search.toLowerCase()

    return [
      afficherNom(note.etudiant),
      note.classe?.nom,
      note.formation?.nom,
      note.matiere,
      note.typeEvaluation,
    ]
      .join(' ')
      .toLowerCase()
      .includes(recherche)
  })

  const totalNotes = notes.length
  const validees = notes.filter((note) => Number(note.note) >= 10).length
  const nonValidees = notes.filter((note) => Number(note.note) < 10).length

  const totalCoefficients = notes.reduce(
    (total, note) => total + Number(note.coefficient || 1),
    0
  )

  const moyenne = totalCoefficients > 0
    ? (
        notes.reduce(
          (total, note) =>
            total + Number(note.note) * Number(note.coefficient || 1),
          0
        ) / totalCoefficients
      ).toFixed(2)
    : '0.00'

  const ouvrirAjout = () => {
    setEditingNote(null)
    setForm({ ...emptyForm })
    setError('')
    setSuccess('')
    setIsModalOpen(true)
  }

  const ouvrirModification = (note) => {
    setEditingNote(note)
    setError('')
    setSuccess('')

    setForm({
      etudiant: note.etudiant?._id || '',
      formation: note.formation?._id || '',
      classe: note.classe?._id || '',
      matiere: note.matiere || '',
      note: note.note ?? '',
      coefficient: note.coefficient || 1,
      typeEvaluation: note.typeEvaluation || 'Devoir',
      dateEvaluation: formaterDateInput(note.dateEvaluation),
      appreciation: note.appreciation || '',
    })

    setIsModalOpen(true)
  }

  const fermerModal = () => {
    setIsModalOpen(false)
    setEditingNote(null)
    setForm({ ...emptyForm })
    setError('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((ancienneForm) => ({
      ...ancienneForm,
      [name]: value,
      ...(name === 'formation' ? { classe: '' } : {}),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!peutModifier) {
      setError("Vous n'avez pas l'autorisation d'effectuer cette opération.")
      return
    }

    if (
      !form.etudiant ||
      !form.formation ||
      !form.classe ||
      !form.matiere.trim() ||
      form.note === '' ||
      !form.dateEvaluation
    ) {
      setError('Veuillez remplir tous les champs obligatoires.')
      return
    }

    const noteValue = Number(form.note)
    const coefficientValue = Number(form.coefficient)

    if (!Number.isFinite(noteValue) || noteValue < 0 || noteValue > 20) {
      setError('La note doit être comprise entre 0 et 20.')
      return
    }

    if (!Number.isInteger(coefficientValue) || coefficientValue < 1) {
      setError('Le coefficient doit être un entier supérieur ou égal à 1.')
      return
    }

    setSaving(true)

    try {
      const donnees = {
        etudiant: form.etudiant,
        formation: form.formation,
        classe: form.classe,
        matiere: form.matiere.trim(),
        note: noteValue,
        coefficient: coefficientValue,
        typeEvaluation: form.typeEvaluation,
        dateEvaluation: form.dateEvaluation,
        appreciation: form.appreciation.trim(),
      }

      if (editingNote) {
        await api.put(`/notes/${editingNote._id}`, donnees)
        setSuccess('Note modifiée avec succès.')
      } else {
        await api.post('/notes', donnees)
        setSuccess('Note ajoutée avec succès.')
      }

      fermerModal()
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

  const supprimerNote = async (id) => {
    if (!estAdmin) return

    if (!window.confirm('Voulez-vous vraiment supprimer cette note ?')) {
      return
    }

    setError('')
    setSuccess('')
    setDeletingId(id)

    try {
      await api.delete(`/notes/${id}`)
      setSuccess('Note supprimée avec succès.')
      await chargerDonnees()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de supprimer cette note.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const getNoteStyle = (note) => {
    const valeur = Number(note)

    if (valeur >= 14) return 'bg-emerald-100 text-emerald-700'
    if (valeur >= 10) return 'bg-blue-100 text-blue-700'

    return 'bg-red-100 text-red-700'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102D4F] text-white">
            <Award size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#102D4F]">Notes</h1>
            <p className="text-sm text-slate-500">
              Gestion et suivi des résultats académiques
            </p>
          </div>
        </div>

        {peutModifier && (
          <button
            onClick={ouvrirAjout}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#F39A32] px-4 py-2.5 text-sm font-semibold text-[#102D4F] shadow-sm transition hover:bg-[#e88c25]"
          >
            <Plus size={18} />
            Nouvelle note
          </button>
        )}
      </div>

      {error && !isModalOpen && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={chargerDonnees} title="Réessayer">
            <RefreshCw size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total des notes</p>
          <p className="mt-1 text-2xl font-bold text-[#102D4F]">{totalNotes}</p>
          <Award className="mt-2 text-[#102D4F]" size={21} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Notes validées</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{validees}</p>
          <CheckCircle className="mt-2 text-emerald-600" size={21} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Notes non validées</p>
          <p className="mt-1 text-2xl font-bold text-red-600">{nonValidees}</p>
          <AlertCircle className="mt-2 text-red-600" size={21} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Moyenne pondérée</p>
          <p className="mt-1 text-2xl font-bold text-[#102D4F]">{moyenne}/20</p>
          <TrendingUp className="mt-2 text-[#F39A32]" size={21} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Rechercher un étudiant, une matière..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#102D4F] focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-275 text-left">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                {[
                  'Étudiant',
                  'Formation',
                  'Classe',
                  'Matière',
                  'Note',
                  'Coeff.',
                  'Évaluation',
                  'Date',
                  ...(peutModifier || estAdmin ? ['Actions'] : []),
                ].map((titre) => (
                  <th
                    key={titre}
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {titre}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={peutModifier || estAdmin ? 9 : 8}
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    Chargement des notes...
                  </td>
                </tr>
              ) : (
                <>
                  {notesFiltrees.map((note) => (
                    <tr key={note._id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-[#102D4F]">
                        {afficherNom(note.etudiant)}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {note.formation?.nom || '—'}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {note.classe?.nom || '—'}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {note.matiere || '—'}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getNoteStyle(note.note)}`}>
                          {note.note}/20
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {note.coefficient || 1}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {note.typeEvaluation || '—'}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {afficherDate(note.dateEvaluation)}
                      </td>

                      {(peutModifier || estAdmin) && (
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            {peutModifier && (
                              <button
                                onClick={() => ouvrirModification(note)}
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#102D4F]"
                                title="Modifier"
                              >
                                <Pencil size={17} />
                              </button>
                            )}

                            {estAdmin && (
                              <button
                                onClick={() => supprimerNote(note._id)}
                                disabled={deletingId === note._id}
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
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

                  {notesFiltrees.length === 0 && (
                    <tr>
                      <td
                        colSpan={peutModifier || estAdmin ? 9 : 8}
                        className="px-5 py-12 text-center text-sm text-slate-500"
                      >
                        Aucune note trouvée.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 px-4 py-6">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-[#102D4F]">
                  {editingNote ? 'Modifier la note' : 'Nouvelle note'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Renseignez les informations de l'évaluation
                </p>
              </div>

              <button
                onClick={fermerModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="etudiant" className="mb-2 block text-sm font-medium text-slate-700">
                    Étudiant *
                  </label>
                  <select
                    id="etudiant"
                    name="etudiant"
                    value={form.etudiant}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#102D4F]"
                  >
                    <option value="">Sélectionner un étudiant</option>
                    {etudiants.map((etudiant) => (
                      <option key={etudiant._id} value={etudiant._id}>
                        {afficherNom(etudiant)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="formation" className="mb-2 block text-sm font-medium text-slate-700">
                    Formation *
                  </label>
                  <select
                    id="formation"
                    name="formation"
                    value={form.formation}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#102D4F]"
                  >
                    <option value="">Sélectionner une formation</option>
                    {formations.map((formation) => (
                      <option key={formation._id} value={formation._id}>
                        {formation.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="classe" className="mb-2 block text-sm font-medium text-slate-700">
                    Classe *
                  </label>
                  <select
                    id="classe"
                    name="classe"
                    value={form.classe}
                    onChange={handleChange}
                    required
                    disabled={!form.formation}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#102D4F] disabled:bg-slate-100"
                  >
                    <option value="">Sélectionner une classe</option>
                    {classesDisponibles.map((classe) => (
                      <option key={classe._id} value={classe._id}>
                        {classe.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="matiere" className="mb-2 block text-sm font-medium text-slate-700">
                    Matière *
                  </label>
                  <input
                    id="matiere"
                    type="text"
                    name="matiere"
                    value={form.matiere}
                    onChange={handleChange}
                    required
                    maxLength="100"
                    placeholder="Ex. Développement Web"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#102D4F]"
                  />
                </div>

                <div>
                  <label htmlFor="note" className="mb-2 block text-sm font-medium text-slate-700">
                    Note / 20 *
                  </label>
                  <input
                    id="note"
                    type="number"
                    name="note"
                    min="0"
                    max="20"
                    step="0.01"
                    value={form.note}
                    onChange={handleChange}
                    required
                    placeholder="Ex. 15.5"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#102D4F]"
                  />
                </div>

                <div>
                  <label htmlFor="coefficient" className="mb-2 block text-sm font-medium text-slate-700">
                    Coefficient *
                  </label>
                  <input
                    id="coefficient"
                    type="number"
                    name="coefficient"
                    min="1"
                    step="1"
                    value={form.coefficient}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#102D4F]"
                  />
                </div>

                <div>
                  <label htmlFor="typeEvaluation" className="mb-2 block text-sm font-medium text-slate-700">
                    Type d'évaluation *
                  </label>
                  <select
                    id="typeEvaluation"
                    name="typeEvaluation"
                    value={form.typeEvaluation}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#102D4F]"
                  >
                    <option value="Devoir">Devoir</option>
                    <option value="Composition">Composition</option>
                    <option value="Examen">Examen</option>
                    <option value="TP">TP</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="dateEvaluation" className="mb-2 block text-sm font-medium text-slate-700">
                    Date d'évaluation *
                  </label>
                  <input
                    id="dateEvaluation"
                    type="date"
                    name="dateEvaluation"
                    value={form.dateEvaluation}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#102D4F]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="appreciation" className="mb-2 block text-sm font-medium text-slate-700">
                    Appréciation
                  </label>
                  <textarea
                    id="appreciation"
                    name="appreciation"
                    value={form.appreciation}
                    onChange={handleChange}
                    rows="3"
                    maxLength="500"
                    placeholder="Commentaire sur le résultat de l'étudiant..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#102D4F]"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={fermerModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#102D4F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173e68] disabled:opacity-60"
                >
                  {saving
                    ? 'Enregistrement...'
                    : editingNote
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
