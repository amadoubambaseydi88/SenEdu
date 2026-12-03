
const mongoose = require('mongoose')
const Presence = require('../models/Presence')
const Student = require('../models/Student')
const Classe = require('../models/Classe')

const champsAutorises = [
  'etudiant',
  'classe',
  'date',
  'statut',
  'remarque',
]

const identifiantValide = (id) => {
  return mongoose.Types.ObjectId.isValid(id)
}

const gererErreur = (error, res, operation) => {
  console.error(`Erreur lors de ${operation} :`, error.message)

  if (res.headersSent) return

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Une présence existe déjà pour cet étudiant, cette classe et cette date.',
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

// Vérifier l'existence de l'étudiant et de la classe
const verifierReferences = (etudiantId, classeId, res) => {
  return Promise.all([
    Student.findById(etudiantId),
    Classe.findById(classeId),
  ]).then(([etudiant, classe]) => {
    if (!etudiant) {
      res.status(404).json({
        message: 'Étudiant introuvable.',
      })
      return false
    }

    if (!classe) {
      res.status(404).json({
        message: 'Classe introuvable.',
      })
      return false
    }

    // Vérifier que l'étudiant appartient à cette classe.
    // Le modèle Student stocke actuellement classe sous forme de chaîne.
    if (String(etudiant.classe) !== String(classe._id)) {
      res.status(400).json({
        message: "Cet étudiant n'appartient pas à cette classe.",
      })
      return false
    }

    return true
  })
}

// Vérifier la date
const dateValide = (date) => {
  return !Number.isNaN(new Date(date).getTime())
}

// Ajouter une présence
exports.ajouterPresence = (req, res) => {
  const {
    etudiant,
    classe,
    date,
    statut,
    remarque,
  } = req.body

  if (!etudiant || !classe) {
    return res.status(400).json({
      message: "L'étudiant et la classe sont obligatoires.",
    })
  }

  if (
    !identifiantValide(etudiant) ||
    !identifiantValide(classe)
  ) {
    return res.status(400).json({
      message: "L'identifiant de l'étudiant ou de la classe est invalide.",
    })
  }

  if (date !== undefined && (!date || !dateValide(date))) {
    return res.status(400).json({
      message: 'La date de présence est invalide.',
    })
  }

  verifierReferences(etudiant, classe, res)
    .then((referencesValides) => {
      if (!referencesValides) return null

      return Presence.create({
        etudiant,
        classe,
        date: date || new Date(),
        statut,
        remarque,
      })
    })
    .then((nouvellePresence) => {
      if (!nouvellePresence) return

      res.status(201).json({
        message: 'Présence enregistrée avec succès.',
        presence: nouvellePresence,
      })
    })
    .catch((error) => {
      gererErreur(error, res, "l'enregistrement de la présence")
    })
}

// Obtenir toutes les présences
exports.obtenirPresences = (req, res) => {
  Presence.find()
    .populate('etudiant', 'nom prenom matricule')
    .populate('classe', 'nom niveau')
    .sort({ date: -1 })
    .then((presences) => {
      res.status(200).json({
        message: 'Liste des présences récupérée avec succès.',
        total: presences.length,
        presences,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la récupération des présences')
    })
}

// Modifier une présence
exports.modifierPresence = (req, res) => {
  const { id } = req.params
  const donnees = { ...req.body }

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de présence invalide.',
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

  if (
    donnees.classe !== undefined &&
    !identifiantValide(donnees.classe)
  ) {
    return res.status(400).json({
      message: 'Identifiant de classe invalide.',
    })
  }

  if (
    donnees.date !== undefined &&
    (!donnees.date || !dateValide(donnees.date))
  ) {
    return res.status(400).json({
      message: 'La date de présence est invalide.',
    })
  }

  Presence.findById(id)
    .then((presenceExistante) => {
      if (!presenceExistante) {
        res.status(404).json({
          message: 'Présence introuvable.',
        })
        return null
      }

      const etudiantId =
        donnees.etudiant || presenceExistante.etudiant

      const classeId =
        donnees.classe || presenceExistante.classe

      return verifierReferences(etudiantId, classeId, res)
    })
    .then((referencesValides) => {
      if (!referencesValides) return null

      return Presence.findByIdAndUpdate(id, donnees, {
        new: true,
        runValidators: true,
        context: 'query',
      })
        .populate('etudiant', 'nom prenom matricule')
        .populate('classe', 'nom niveau')
    })
    .then((presenceModifiee) => {
      if (!presenceModifiee) return

      res.status(200).json({
        message: 'Présence modifiée avec succès.',
        presence: presenceModifiee,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la modification de la présence')
    })
}

// Supprimer une présence
exports.supprimerPresence = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de présence invalide.',
    })
  }

  Presence.findByIdAndDelete(id)
    .then((presenceSupprimee) => {
      if (!presenceSupprimee) {
        return res.status(404).json({
          message: 'Présence introuvable.',
        })
      }

      res.status(200).json({
        message: 'Présence supprimée avec succès.',
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la suppression de la présence')
    })
}
