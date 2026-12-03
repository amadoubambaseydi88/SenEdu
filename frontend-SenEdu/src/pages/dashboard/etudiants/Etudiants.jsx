
import { useEffect, useState, useCallback } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  UserCheck,
  UserX,
  RefreshCw,
} from 'lucide-react'
import api from '../../../services/api'

const emptyForm = {
  matricule: '',
  nom: '',
  prenom: '',
  dateNaissance: '',
  sexe: '',
  telephone: '',
  adresse: '',
  nomTuteur: '',
  telephoneTuteur: '',
  formation: '',
  classe: '',
  statut: 'Actif',
}

function obtenirUtilisateur() {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || 'null')
  } catch {
    return null
  }
}

function obtenirDateInput(date) {
  if (!date) return ''

  const valeur = new Date(date)

  if (Number.isNaN(valeur.getTime())) return ''

  return [
    valeur.getFullYear(),
    String(valeur.getMonth() + 1).padStart(2, '0'),
    String(valeur.getDate()).padStart(2, '0'),
  ].join('-')
}

export default function Etudiants() {
  const utilisateur = obtenirUtilisateur()
  const role = utilisateur?.role

  const peutAjouter = [
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
  ].includes(role)

  const peutModifier = [
    'Administrateur',
    'Responsable pédagogique',
  ].includes(role)

  const peutSupprimer = role === 'Administrateur'

  const peutGerer = peutAjouter || peutModifier || peutSupprimer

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

    api.get('/etudiants')
      .then((response) => {
        if (!actif) return

        setEtudiants(
          Array.isArray(response.data?.etudiants)
            ? response.data.etudiants
            : []
        )
      })
      .catch((err) => {
        if (!actif) return

        setError(
          err.response?.data?.message ||
            'Impossible de charger les étudiants.'
        )
      })
      .finally(() => {
        if (actif) setLoading(false)
      })

    return () => {
      actif = false
    }
  }, [])

  // Actualiser la liste
  const chargerEtudiants = useCallback(() => {
    setLoading(true)
    setError('')

    api.get('/etudiants')
      .then((response) => {
        setEtudiants(
          Array.isArray(response.data?.etudiants)
            ? response.data.etudiants
            : []
        )
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            'Impossible de charger les étudiants.'
        )
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  // Modifier les champs
  function modifierChamp(e) {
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

  // Préparer la modification
  function handleEdit(item) {
    setForm({
      matricule: item.matricule || '',
      nom: item.nom || '',
      prenom: item.prenom || '',
      dateNaissance: obtenirDateInput(item.dateNaissance),
      sexe: item.sexe || '',
      telephone: item.telephone || '',
      adresse: item.adresse || '',
      nomTuteur: item.nomTuteur || '',
      telephoneTuteur: item.telephoneTuteur || '',
      formation: item.formation || '',
      classe: item.classe || '',
      statut: item.statut || 'Actif',
    })

    setEditingId(item._id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  // Ajouter ou modifier
  function handleSubmit(e) {
    e.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')
    setSaving(true)

    const donnees = {
      ...form,
      matricule: form.matricule.trim().toUpperCase(),
      nom: form.nom.trim(),
      prenom: form.prenom.trim(),
      telephone: form.telephone.trim(),
      adresse: form.adresse.trim(),
      nomTuteur: form.nomTuteur.trim(),
      telephoneTuteur: form.telephoneTuteur.trim(),
      formation: form.formation.trim(),
      classe: form.classe.trim(),
    }

    const requete = editingId
      ? api.put(`/etudiants/${editingId}`, donnees)
      : api.post('/etudiants', donnees)

    requete
      .then((response) => {
        setSuccess(
          response.data?.message ||
            (editingId
              ? 'Étudiant modifié avec succès.'
              : 'Étudiant ajouté avec succès.')
        )

        setForm({ ...emptyForm })
        setEditingId(null)
        setShowForm(false)

        chargerEtudiants()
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

  // Supprimer un étudiant
  function handleDelete(id) {
    if (deletingId) return

    const confirmation = window.confirm(
      'Voulez-vous vraiment supprimer cet étudiant ?'
    )

    if (!confirmation) return

    setError('')
    setSuccess('')
    setDeletingId(id)

    api.delete(`/etudiants/${id}`)
      .then((response) => {
        setSuccess(
          response.data?.message || 'Étudiant supprimé avec succès.'
        )
        chargerEtudiants()
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            'Impossible de supprimer cet étudiant.'
        )
      })
      .finally(() => {
        setDeletingId(null)
      })
  }

  // Fermer le formulaire
  function fermerFormulaire() {
    setShowForm(false)
    setEditingId(null)
    setForm({ ...emptyForm })
  }

  // Recherche
  const filtered = etudiants.filter((item) => {
    const recherche = search.trim().toLowerCase()

    return (
      `${item.nom || ''} ${item.prenom || ''}`
        .toLowerCase()
        .includes(recherche) ||
      (item.matricule || '').toLowerCase().includes(recherche) ||
      (item.telephone || '').toLowerCase().includes(recherche)
    )
  })

  // Statistiques
  const actifs = etudiants.filter(
    (item) => item.statut === 'Actif'
  ).length

  const inactifs = etudiants.length - actifs

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102D4F] text-white">
            <Users size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#102D4F]">
              Gestion des étudiants
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Consultez et gérez les étudiants de votre établissement.
            </p>
          </div>
        </div>

        {peutAjouter && (
          <button
            type="button"
            onClick={ouvrirFormulaire}
            className="flex items-center gap-2 rounded-lg bg-[#F39A32] px-4 py-3 text-sm font-semibold text-[#102D4F] hover:bg-orange-400"
          >
            <Plus size={18} />
            Nouvel étudiant
          </button>
        )}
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
          <p className="text-sm text-slate-500">Total étudiants</p>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-2xl font-bold text-[#102D4F]">
              {etudiants.length}
            </p>
            <Users className="text-blue-600" size={23} />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Étudiants actifs</p>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-2xl font-bold text-green-600">
              {actifs}
            </p>
            <UserCheck className="text-green-600" size={23} />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Autres statuts</p>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-2xl font-bold text-red-600">
              {inactifs}
            </p>
            <UserX className="text-red-600" size={23} />
          </div>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#102D4F]">
                {editingId ? 'Modifier un étudiant' : 'Nouvel étudiant'}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Renseignez les informations de l'étudiant.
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
              name="matricule"
              required
              placeholder="Matricule"
              value={form.matricule}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="nom"
              required
              placeholder="Nom"
              value={form.nom}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="prenom"
              required
              placeholder="Prénom"
              value={form.prenom}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="dateNaissance"
              required
              type="date"
              value={form.dateNaissance}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <select
              name="sexe"
              required
              value={form.sexe}
              onChange={modifierChamp}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="">Sélectionner le sexe</option>
              <option value="Masculin">Masculin</option>
              <option value="Féminin">Féminin</option>
            </select>

            <input
              name="telephone"
              required
              placeholder="Téléphone"
              value={form.telephone}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="adresse"
              placeholder="Adresse"
              value={form.adresse}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="nomTuteur"
              placeholder="Nom du tuteur"
              value={form.nomTuteur}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="telephoneTuteur"
              placeholder="Téléphone du tuteur"
              value={form.telephoneTuteur}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="formation"
              required
              placeholder="Formation"
              value={form.formation}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              name="classe"
              required
              placeholder="Classe"
              value={form.classe}
              onChange={modifierChamp}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <select
              name="statut"
              value={form.statut}
              onChange={modifierChamp}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="Actif">Actif</option>
              <option value="Suspendu">Suspendu</option>
              <option value="Diplômé">Diplômé</option>
              <option value="Abandonné">Abandonné</option>
            </select>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#102D4F] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? 'Enregistrement...'
                  : editingId
                    ? 'Enregistrer les modifications'
                    : "Enregistrer l'étudiant"}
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

      {/* Liste des étudiants */}
      <div className="rounded-xl border bg-white p-5">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex flex-1 items-center gap-3 rounded-lg border px-3">
            <Search size={19} className="text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, matricule ou téléphone..."
              className="w-full py-3 text-sm outline-none"
            />
          </div>

          <button
            type="button"
            onClick={chargerEtudiants}
            title="Actualiser"
            disabled={loading}
            className="rounded-lg border p-3 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? 'animate-spin' : ''}
            />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Étudiant</th>
                <th className="p-4">Matricule</th>
                <th className="p-4">Téléphone</th>
                <th className="p-4">Formation</th>
                <th className="p-4">Classe</th>
                <th className="p-4">Statut</th>
                {peutGerer && <th className="p-4">Actions</th>}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={peutGerer ? 7 : 6}
                    className="p-10 text-center text-slate-500"
                  >
                    Chargement des étudiants...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={peutGerer ? 7 : 6}
                    className="p-10 text-center text-slate-500"
                  >
                    <Users size={32} className="mx-auto mb-2 text-slate-300" />
                    Aucun étudiant trouvé.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item._id} className="border-t hover:bg-slate-50">
                    <td className="p-4 font-medium text-[#102D4F]">
                      {item.prenom} {item.nom}
                    </td>

                    <td className="p-4">{item.matricule}</td>
                    <td className="p-4">{item.telephone}</td>
                    <td className="p-4">{item.formation}</td>
                    <td className="p-4">{item.classe}</td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.statut === 'Actif'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}
                      >
                        {item.statut}
                      </span>
                    </td>

                    {peutGerer && (
                      <td className="p-4">
                        <div className="flex gap-2">
                          {peutModifier && (
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              title="Modifier"
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={18} />
                            </button>
                          )}

                          {peutSupprimer && (
                            <button
                              type="button"
                              onClick={() => handleDelete(item._id)}
                              title="Supprimer"
                              disabled={deletingId === item._id}
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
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
