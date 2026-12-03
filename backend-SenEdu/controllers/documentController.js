
const mongoose = require('mongoose')
const Document = require('../models/Document')
const Student = require('../models/Student')

const champsAutorises = [
  'etudiant',
  'nom',
  'type',
  'fichier',
  'description',
  'dateAjout',
]

// Vérifier les identifiants MongoDB
const identifiantValide = (id) => {
  return mongoose.Types.ObjectId.isValid(id)
}

// Gestion centralisée des erreurs
const gererErreur = (error, res, operation) => {
  console.error(`Erreur lors de ${operation} :`, error.message)

  if (res.headersSent) return

  if (
    error.name === 'ValidationError' ||
    error.name === 'CastError'
  ) {
    return res.status(400).json({
      message: 'Les données du document sont invalides.',
    })
  }

  res.status(500).json({
    message: `Une erreur est survenue lors de ${operation}.`,
  })
}

// Vérifier l'existence de l'étudiant
const verifierEtudiant = (id, res) => {
  return Student.findById(id).then((student) => {
    if (!student) {
      res.status(404).json({
        message: 'Étudiant introuvable.',
      })
      return false
    }

    return true
  })
}

// Ajouter un document
exports.ajouterDocument = (req, res) => {
  const {
    etudiant,
    nom,
    type,
    fichier,
    description,
  } = req.body

  if (!etudiant || !nom || !type || !fichier) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs obligatoires.',
    })
  }

  if (!identifiantValide(etudiant)) {
    return res.status(400).json({
      message: "Identifiant de l'étudiant invalide.",
    })
  }

  verifierEtudiant(etudiant, res)
    .then((etudiantValide) => {
      if (!etudiantValide) return null

      return Document.create({
        etudiant,
        nom,
        type,
        fichier,
        description,
      })
    })
    .then((nouveauDocument) => {
      if (!nouveauDocument) return

      res.status(201).json({
        message: 'Document ajouté avec succès.',
        document: nouveauDocument,
      })
    })
    .catch((error) => {
      gererErreur(error, res, "l'ajout du document")
    })
}

// Obtenir tous les documents
exports.obtenirDocuments = (req, res) => {
  Document.find()
    .populate('etudiant', 'nom prenom matricule')
    .sort({ dateAjout: -1 })
    .then((documents) => {
      res.status(200).json({
        message: 'Liste des documents récupérée avec succès.',
        total: documents.length,
        documents,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la récupération des documents')
    })
}

// Modifier un document
exports.modifierDocument = (req, res) => {
  const { id } = req.params
  const donnees = { ...req.body }

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de document invalide.',
    })
  }

  if (Object.keys(donnees).length === 0) {
    return res.status(400).json({
      message: 'Aucune donnée à modifier.',
    })
  }

  const champsInterdits = Object.keys(donnees).filter(
    (champ) => !champsAutorises.includes(champ)
  )

  if (champsInterdits.length > 0) {
    return res.status(400).json({
      message: 'Certains champs ne peuvent pas être modifiés.',
    })
  }

  if (
    donnees.etudiant !== undefined &&
    !identifiantValide(donnees.etudiant)
  ) {
    return res.status(400).json({
      message: "Identifiant de l'étudiant invalide.",
    })
  }

  Document.findById(id)
    .then((documentExistant) => {
      if (!documentExistant) {
        res.status(404).json({
          message: 'Document introuvable.',
        })
        return null
      }

      if (donnees.etudiant === undefined) {
        return true
      }

      return verifierEtudiant(donnees.etudiant, res)
    })
    .then((documentValide) => {
      if (!documentValide) return null

      return Document.findByIdAndUpdate(id, donnees, {
        new: true,
        runValidators: true,
        context: 'query',
      }).populate('etudiant', 'nom prenom matricule')
    })
    .then((documentModifie) => {
      if (!documentModifie) return

      res.status(200).json({
        message: 'Document modifié avec succès.',
        document: documentModifie,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la modification du document')
    })
}

// Supprimer un document
exports.supprimerDocument = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de document invalide.',
    })
  }

  Document.findByIdAndDelete(id)
    .then((documentSupprime) => {
      if (!documentSupprime) {
        return res.status(404).json({
          message: 'Document introuvable.',
        })
      }

      res.status(200).json({
        message: 'Document supprimé avec succès.',
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la suppression du document')
    })
}
