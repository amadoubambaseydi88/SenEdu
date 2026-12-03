
import { useState, useEffect, useCallback } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CreditCard,
  CircleCheck,
  Banknote,
  Clock3,
  RefreshCw,
} from 'lucide-react'
import api from '../../../services/api'

const emptyForm = {
  etudiant: '',
  montant: '',
  type: '',
  datePaiement: new Date().toISOString().split('T')[0],
  modePaiement: '',
  reference: '',
  statut: 'Payé',
}

const lireUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || '{}')
  } catch {
    return {}
  }
}

const formaterDate = (date) => {
  if (!date) return '—'

  const valeur = new Date(date)

  return Number.isNaN(valeur.getTime())
    ? '—'
    : valeur.toLocaleDateString('fr-FR')
}

export default function Paiements() {
  const utilisateur = lireUtilisateur()
  const estAdmin = utilisateur.role === 'Administrateur'

  const peutModifier = [
    'Administrateur',
    'Comptable',
  ].includes(utilisateur.role)

  const [paiements, setPaiements] = useState([])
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
      api.get('/paiements'),
      api.get('/etudiants'),
    ])
      .then(([paiementsResponse, etudiantsResponse]) => {
        setPaiements(
          Array.isArray(paiementsResponse.data.paiements)
            ? paiementsResponse.data.paiements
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
          'Impossible de charger les paiements.'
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


  function handleChange(e) {
    const { name, value } = e.target

    setForm((ancienForm) => ({
      ...ancienForm,
      [name]: value,
    }))
  }

  function fermerFormulaire() {
    setShowForm(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  function ouvrirNouveauFormulaire() {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function handleEdit(item) {
    if (!peutModifier) return

    setForm({
      etudiant:
        typeof item.etudiant === 'object'
          ? item.etudiant?._id || ''
          : item.etudiant || '',
      montant: item.montant ?? '',
      type: item.type || '',
      datePaiement: item.datePaiement
        ? new Date(item.datePaiement).toISOString().split('T')[0]
        : '',
      modePaiement: item.modePaiement || '',
      reference: item.reference || '',
      statut: item.statut || 'Payé',
    })

    setEditingId(item._id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!peutModifier) {
      setError("Vous n'avez pas l'autorisation de modifier les paiements.")
      return
    }

    const montant = Number(form.montant)

    if (
      !form.etudiant ||
      !form.type ||
      !form.modePaiement ||
      !form.datePaiement ||
      !Number.isFinite(montant) ||
      montant <= 0
    ) {
      setError('Veuillez renseigner correctement tous les champs obligatoires.')
      return
    }

    const paiementData = {
      etudiant: form.etudiant,
      montant,
      type: form.type,
      modePaiement: form.modePaiement,
      datePaiement: form.datePaiement,
      reference: form.reference.trim(),
      statut: form.statut,
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const requete = editingId
      ? api.put(`/paiements/${editingId}`, paiementData)
      : api.post('/paiements', paiementData)

    requete
      .then((response) => {
        setSuccess(
          response.data.message ||
          (editingId
            ? 'Paiement modifié avec succès.'
            : 'Paiement ajouté avec succès.')
        )

        fermerFormulaire()
        return chargerDonnees()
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

  function handleDelete(id) {
    if (!estAdmin) {
      setError('Seul un administrateur peut supprimer un paiement.')
      return
    }

    if (!window.confirm('Voulez-vous vraiment supprimer ce paiement ?')) {
      return
    }

    setDeletingId(id)
    setError('')
    setSuccess('')

    api.delete(`/paiements/${id}`)
      .then((response) => {
        setSuccess(
          response.data.message || 'Paiement supprimé avec succès.'
        )
        return chargerDonnees()
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
          'Impossible de supprimer ce paiement.'
        )
      })
      .finally(() => {
        setDeletingId(null)
      })
  }

  const formatMontant = (montant) =>
    `${new Intl.NumberFormat('fr-FR').format(Number(montant || 0))} FCFA`

  const nomEtudiant = (etudiant) => {
    if (!etudiant) return 'Étudiant inconnu'

    if (typeof etudiant === 'string') {
      return etudiant
    }

    return `${etudiant.prenom || ''} ${etudiant.nom || ''}`.trim() ||
      'Étudiant inconnu'
  }

  const nomFormation = (etudiant) => {
    if (!etudiant || typeof etudiant === 'string') return '—'

    const formation = etudiant.formation

    return typeof formation === 'object'
      ? formation?.nom || '—'
      : formation || '—'
  }

  const recherche = search.toLowerCase().trim()

  const filtered = paiements.filter((item) => {
    const nom = nomEtudiant(item.etudiant).toLowerCase()
    const reference = String(item.reference || '').toLowerCase()
    const formation = nomFormation(item.etudiant).toLowerCase()
    const type = String(item.type || '').toLowerCase()

    return (
      nom.includes(recherche) ||
      reference.includes(recherche) ||
      formation.includes(recherche) ||
      type.includes(recherche)
    )
  })

  const totalPaye = paiements
    .filter((item) => item.statut === 'Payé')
    .reduce((total, item) => total + Number(item.montant || 0), 0)

  const totalAnnule = paiements
    .filter((item) => item.statut === 'Annulé')
    .reduce((total, item) => total + Number(item.montant || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102D4F] text-white">
            <CreditCard size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#102D4F]">
              Gestion des paiements
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Suivez les paiements et les opérations financières des étudiants.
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
              Nouveau paiement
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
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total des paiements</p>
              <p className="mt-2 text-2xl font-bold text-[#102D4F]">
                {paiements.length}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
              <CreditCard size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Montant encaissé</p>
              <p className="mt-2 text-xl font-bold text-green-600">
                {formatMontant(totalPaye)}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-100 text-green-600">
              <Banknote size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Montant annulé</p>
              <p className="mt-2 text-xl font-bold text-red-600">
                {formatMontant(totalAnnule)}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-100 text-red-600">
              <Clock3 size={21} />
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#102D4F]">
                {editingId ? 'Modifier un paiement' : 'Nouveau paiement'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Renseignez les informations du paiement.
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
            <select
              required
              name="etudiant"
              value={form.etudiant}
              onChange={handleChange}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="">Sélectionner un étudiant</option>
              {etudiants.map((etudiant) => (
                <option key={etudiant._id} value={etudiant._id}>
                  {etudiant.prenom} {etudiant.nom}
                </option>
              ))}
            </select>

            <select
              required
              name="type"
              value={form.type}
              onChange={handleChange}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="">Type de paiement</option>
              <option value="Inscription">Inscription</option>
              <option value="Scolarité">Scolarité</option>
              <option value="Autre">Autre</option>
            </select>

            <input
              required
              type="number"
              min="1"
              step="1"
              name="montant"
              placeholder="Montant en FCFA"
              value={form.montant}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <input
              required
              type="date"
              name="datePaiement"
              value={form.datePaiement}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <select
              required
              name="modePaiement"
              value={form.modePaiement}
              onChange={handleChange}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="">Mode de paiement</option>
              <option value="Espèces">Espèces</option>
              <option value="Wave">Wave</option>
              <option value="Orange Money">Orange Money</option>
              <option value="Virement">Virement</option>
              <option value="Chèque">Chèque</option>
            </select>

            <input
              name="reference"
              placeholder="Référence du paiement"
              value={form.reference}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-[#F39A32]"
            />

            <select
              required
              name="statut"
              value={form.statut}
              onChange={handleChange}
              className="rounded-lg border bg-white p-3 outline-none focus:border-[#F39A32]"
            >
              <option value="Payé">Payé</option>
              <option value="Annulé">Annulé</option>
            </select>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#102D4F] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
              >
                {saving
                  ? 'Enregistrement...'
                  : editingId
                    ? 'Enregistrer les modifications'
                    : 'Enregistrer le paiement'}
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
            placeholder="Rechercher un paiement..."
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Étudiant</th>
                <th className="p-4">Formation</th>
                <th className="p-4">Type</th>
                <th className="p-4">Montant</th>
                <th className="p-4">Date</th>
                <th className="p-4">Mode</th>
                <th className="p-4">Référence</th>
                <th className="p-4">Statut</th>
                {peutModifier && <th className="p-4">Actions</th>}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={peutModifier ? 9 : 8}
                    className="p-10 text-center text-slate-500"
                  >
                    Chargement des paiements...
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr
                    key={item._id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="p-4 font-medium text-[#102D4F]">
                      {nomEtudiant(item.etudiant)}
                    </td>

                    <td className="p-4">
                      {nomFormation(item.etudiant)}
                    </td>

                    <td className="p-4">{item.type || '—'}</td>

                    <td className="p-4 font-semibold">
                      {formatMontant(item.montant)}
                    </td>

                    <td className="p-4">
                      {formaterDate(item.datePaiement)}
                    </td>

                    <td className="p-4">{item.modePaiement || '—'}</td>

                    <td className="p-4 text-xs text-slate-500">
                      {item.reference || '—'}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                          item.statut === 'Payé'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {item.statut === 'Payé' && (
                          <CircleCheck size={13} />
                        )}
                        {item.statut || '—'}
                      </span>
                    </td>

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
                    colSpan={peutModifier ? 9 : 8}
                    className="p-10 text-center text-slate-500"
                  >
                    <CreditCard
                      size={32}
                      className="mx-auto mb-2 text-slate-300"
                    />
                    Aucun paiement trouvé.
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
