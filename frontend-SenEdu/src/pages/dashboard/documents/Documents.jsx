
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  FolderOpen,
  FileText,
  FileCheck,
  File,
  FileImage,
  RefreshCw,
} from 'lucide-react'
import api from '../../../services/api'

const typesDocuments = [
  'CNI',
  'Diplôme',
  'Certificat',
  'Photo',
  'Reçu',
  'Autre',
]

const emptyForm = {
  nom: '',
  etudiant: '',
  type: 'Autre',
  fichier: '',
  description: '',
}

const getListe = (data, propriete) => {
  if (Array.isArray(data?.[propriete])) return data[propriete]
  if (Array.isArray(data)) return data
  return []
}

const formaterDate = (date) => {
  if (!date) return '—'

  const valeur = new Date(date)

  if (Number.isNaN(valeur.getTime())) return '—'

  return valeur.toLocaleDateString('fr-FR')
}

const getFileIcon = (fichier) => {
  const extension = String(fichier || '').split('.').pop()?.toLowerCase()

  if (extension === 'pdf') return FileText
  if (['doc', 'docx'].includes(extension)) return File
  if (['jpg', 'jpeg', 'png', 'webp'].includes(extension)) {
    return FileImage
  }

  return FileText
}

const getUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    return {}
  }
}

export default function Documents() {
  const [documents, setDocuments] = useState([])
  const [etudiants, setEtudiants] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const [chargement, setChargement] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  const utilisateur = getUtilisateur()
  const role = utilisateur?.role || ''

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

  const chargerDonnees = useCallback(async () => {
    setChargement(true)
    setErreur('')

    try {
      const requetes = [api.get('/documents')]

      if (peutAjouter || peutModifier) {
        requetes.push(api.get('/etudiants'))
      }

      const reponses = await Promise.all(requetes)

      setDocuments(getListe(reponses[0]?.data, 'documents'))

      if (reponses[1]) {
        setEtudiants(getListe(reponses[1].data, 'etudiants'))
      } else {
        setEtudiants([])
      }
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          'Impossible de charger les documents.'
      )
    } finally {
      setChargement(false)
    }
  }, [peutAjouter, peutModifier])

  useEffect(() => {
    const timer = setTimeout(() => {
      chargerDonnees()
    }, 0)

    return () => clearTimeout(timer)
  }, [chargerDonnees])

  const filteredDocuments = documents.filter((doc) => {
    const etudiant = doc.etudiant

    const nomEtudiant =
      etudiant && typeof etudiant === 'object'
        ? `${etudiant.prenom || ''} ${etudiant.nom || ''} ${etudiant.matricule || ''}`
        : ''

    const contenu = [
      doc.nom,
      nomEtudiant,
      doc.type,
      doc.fichier,
      doc.description,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return contenu.includes(search.toLowerCase())
  })

  const ouvrirAjout = () => {
    setEditingId(null)
    setForm({ ...emptyForm })
    setErreur('')
    setSucces('')
    setShowModal(true)
  }

  const ouvrirModification = (doc) => {
    setEditingId(doc._id)

    setForm({
      nom: doc.nom || '',
      etudiant:
        typeof doc.etudiant === 'object'
          ? doc.etudiant?._id || ''
          : doc.etudiant || '',
      type: doc.type || 'Autre',
      fichier: doc.fichier || '',
      description: doc.description || '',
    })

    setErreur('')
    setSucces('')
    setShowModal(true)
  }

  const fermerModal = () => {
    if (saving) return

    setShowModal(false)
    setEditingId(null)
    setForm({ ...emptyForm })
    setErreur('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (
      !form.nom.trim() ||
      !form.etudiant ||
      !form.fichier.trim()
    ) {
      setErreur('Veuillez renseigner tous les champs obligatoires.')
      return
    }

    if (!typesDocuments.includes(form.type)) {
      setErreur('Veuillez sélectionner un type de document valide.')
      return
    }

    setSaving(true)
    setErreur('')
    setSucces('')

    const donnees = {
      nom: form.nom.trim(),
      etudiant: form.etudiant,
      type: form.type,
      fichier: form.fichier.trim(),
      description: form.description.trim(),
    }

    try {
      if (editingId) {
        await api.put(`/documents/${editingId}`, donnees)
        setSucces('Document modifié avec succès.')
      } else {
        await api.post('/documents', donnees)
        setSucces('Document ajouté avec succès.')
      }

      setShowModal(false)
      setEditingId(null)
      setForm({ ...emptyForm })

      await chargerDonnees()
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          'Une erreur est survenue lors de l’enregistrement.'
      )
    } finally {
      setSaving(false)
    }
  }

  const supprimerDocument = async (id) => {
    if (!id || deletingId) return

    const confirmation = window.confirm(
      'Voulez-vous vraiment supprimer ce document ?'
    )

    if (!confirmation) return

    setDeletingId(id)
    setErreur('')
    setSucces('')

    try {
      await api.delete(`/documents/${id}`)
      setSucces('Document supprimé avec succès.')
      await chargerDonnees()
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          'Impossible de supprimer ce document.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const nombreCertificats = documents.filter(
    (doc) => doc.type === 'Certificat'
  ).length

  const nombreDiplomes = documents.filter(
    (doc) => doc.type === 'Diplôme'
  ).length

  const inputClass =
    'w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#F39A32] focus:ring-2 focus:ring-orange-100'

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#102D4F]">
            Gestion des documents
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Centralisez et organisez les documents administratifs des étudiants.
          </p>
        </div>

        {peutAjouter && (
          <button
            type="button"
            onClick={ouvrirAjout}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#F39A32] px-5 py-3 text-sm font-semibold text-[#102D4F] hover:bg-orange-400"
          >
            <Plus size={18} />
            Ajouter un document
          </button>
        )}
      </div>

      {erreur && !showModal && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {erreur}
        </div>
      )}

      {succes && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {succes}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          {
            label: 'Documents enregistrés',
            value: documents.length,
            icon: FolderOpen,
          },
          {
            label: 'Certificats',
            value: nombreCertificats,
            icon: FileCheck,
          },
          {
            label: 'Diplômes',
            value: nombreDiplomes,
            icon: FileText,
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
              Bibliothèque des documents
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Retrouvez les documents enregistrés dans la plateforme.
            </p>
          </div>

          <div className="flex w-full gap-2 md:max-w-sm">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Rechercher un document..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#F39A32]"
              />
            </div>

            <button
              type="button"
              onClick={chargerDonnees}
              disabled={chargement}
              title="Actualiser"
              className="rounded-lg border border-slate-200 px-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={chargement ? 'animate-spin' : ''}
              />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-187.5 text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                <th className="px-4 py-4">Document</th>
                <th className="px-4 py-4">Étudiant</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">Date d'ajout</th>
                <th className="px-4 py-4">Fichier</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {!chargement &&
                filteredDocuments.map((doc) => {
                  const Icon = getFileIcon(doc.fichier)
                  const etudiant = doc.etudiant

                  const nomEtudiant =
                    etudiant && typeof etudiant === 'object'
                      ? `${etudiant.prenom || ''} ${etudiant.nom || ''}`.trim()
                      : 'Étudiant inconnu'

                  return (
                    <tr
                      key={doc._id}
                      className="border-b border-slate-50 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-blue-50 p-2 text-[#102D4F]">
                            <Icon size={20} />
                          </div>
                          <span className="font-medium text-slate-800">
                            {doc.nom || 'Document sans nom'}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        <div>{nomEtudiant}</div>
                        {etudiant?.matricule && (
                          <div className="text-xs text-slate-400">
                            {etudiant.matricule}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#102D4F]">
                          {doc.type || 'Autre'}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {formaterDate(doc.dateAjout)}
                      </td>

                      <td className="max-w-48 truncate px-4 py-4 text-slate-600">
                        {doc.fichier || '—'}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          {peutModifier && (
                            <button
                              type="button"
                              onClick={() => ouvrirModification(doc)}
                              title="Modifier"
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={17} />
                            </button>
                          )}

                          {peutSupprimer && (
                            <button
                              type="button"
                              onClick={() => supprimerDocument(doc._id)}
                              disabled={deletingId === doc._id}
                              title="Supprimer"
                              className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>

          {chargement ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Chargement des documents...
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Aucun document trouvé.
            </div>
          ) : null}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#102D4F]">
                  {editingId ? 'Modifier le document' : 'Ajouter un document'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Renseignez les informations du document.
                </p>
              </div>

              <button
                type="button"
                onClick={fermerModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {erreur && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {erreur}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="document-nom"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Nom du document *
                </label>
                <input
                  id="document-nom"
                  required
                  value={form.nom}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, nom: e.target.value }))
                  }
                  className={inputClass}
                  placeholder="Ex : Diplôme de Licence"
                />
              </div>

              <div>
                <label
                  htmlFor="document-etudiant"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Étudiant *
                </label>
                <select
                  id="document-etudiant"
                  required
                  value={form.etudiant}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, etudiant: e.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="">Sélectionner un étudiant</option>
                  {etudiants.map((etudiant) => (
                    <option key={etudiant._id} value={etudiant._id}>
                      {etudiant.prenom} {etudiant.nom} — {etudiant.matricule}
                    </option>
                  ))}
                </select>

                {etudiants.length === 0 && (
                  <p className="mt-1 text-xs text-orange-600">
                    Aucun étudiant disponible. Vérifiez que des étudiants sont enregistrés.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="document-type"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Type de document *
                </label>
                <select
                  id="document-type"
                  value={form.type}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, type: e.target.value }))
                  }
                  className={inputClass}
                >
                  {typesDocuments.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="document-fichier"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Nom ou chemin du fichier *
                </label>
                <input
                  id="document-fichier"
                  required
                  value={form.fichier}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, fichier: e.target.value }))
                  }
                  className={inputClass}
                  placeholder="Ex : diplome-mamadou.pdf"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Saisissez le nom ou le chemin du fichier. L'envoi réel du fichier n'est pas encore activé.
                </p>
              </div>

              <div>
                <label
                  htmlFor="document-description"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="document-description"
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className={inputClass}
                  placeholder="Description complémentaire..."
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={fermerModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={saving || etudiants.length === 0}
                  className="rounded-lg bg-[#102D4F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1b426d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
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
