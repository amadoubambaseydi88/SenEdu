
const mongoose = require('mongoose')
const Formation = require('../models/Formation')
const Classe = require('../models/Classe')

const champsAutorises = [
  'nom',
  'description',
  'duree',
  'niveau',
  'fraisInscription',
  'fraisScolarite',
  'statut',
]

const identifiantValide = (id) => {
  return mongoose.Types.ObjectId.isValid(id)
}

const gererErreur = (error, res, operation) => {
  console.error(`Erreur lors de ${operation} :`, error.message)

  if (res.headersSent) return

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Une formation portant ce nom existe déjà.',
    })
  }

  if (
    error.name === 'ValidationError' ||
    error.name === 'CastError'
  ) {
    return res.status(400).json({
      message: 'Les données fournies sont invalides.',
    })
  }

  res.status(500).json({
    message: `Une erreur est survenue lors de ${operation}.`,
  })
}

// Ajouter une formation
const ajouterFormation = (req, res) => {
  const {
    nom,
    description,
    duree,
    niveau,
    fraisInscription,
    fraisScolarite,
  } = req.body

  if (
    !nom ||
    !duree ||
    !niveau ||
    fraisInscription === undefined ||
    fraisScolarite === undefined
  ) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs obligatoires.',
    })
  }

  Formation.findOne({
    nom: nom.trim(),
  })
    .then((formationExistante) => {
      if (formationExistante) {
        return res.status(409).json({
          message: 'Cette formation existe déjà.',
        })
      }

      return Formation.create({
        nom,
        description,
        duree,
        niveau,
        fraisInscription,
        fraisScolarite,
      })
    })
    .then((formationEnregistree) => {
      if (!formationEnregistree) return

      res.status(201).json({
        message: 'Formation ajoutée avec succès.',
        formation: formationEnregistree,
      })
    })
    .catch((error) => {
      gererErreur(error, res, "l'ajout de la formation")
    })
}

// Lister les formations
const obtenirFormations = (req, res) => {
  Formation.find()
    .sort({ createdAt: -1 })
    .then((formations) => {
      res.status(200).json({
        message: 'Liste des formations récupérée avec succès.',
        total: formations.length,
        formations,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la récupération des formations')
    })
}

// Modifier une formation
const modifierFormation = (req, res) => {
  const { id } = req.params
  const donnees = { ...req.body }

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de formation invalide.',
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

  Formation.findByIdAndUpdate(id, donnees, {
    new: true,
    runValidators: true,
    context: 'query',
  })
    .then((formationModifiee) => {
      if (!formationModifiee) {
        return res.status(404).json({
          message: 'Formation introuvable.',
        })
      }

      res.status(200).json({
        message: 'Formation modifiée avec succès.',
        formation: formationModifiee,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la modification de la formation')
    })
}

// Supprimer une formation
const supprimerFormation = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de formation invalide.',
    })
  }

  Formation.findById(id)
    .then((formationExistante) => {
      if (!formationExistante) {
        return res.status(404).json({
          message: 'Formation introuvable.',
        })
      }

      return Classe.findOne({ formation: id })
    })
    .then((classeExistante) => {
      if (!classeExistante) {
        return Formation.findByIdAndDelete(id)
      }

      res.status(409).json({
        message:
          'Impossible de supprimer cette formation : elle est associée à une ou plusieurs classes.',
      })

      return null
    })
    .then((formationSupprimee) => {
      if (!formationSupprimee) return

      res.status(200).json({
        message: 'Formation supprimée avec succès.',
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la suppression de la formation')
    })
}

module.exports = {
  ajouterFormation,
  obtenirFormations,
  modifierFormation,
  supprimerFormation,
}
