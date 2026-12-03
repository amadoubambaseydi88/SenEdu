
const mongoose = require('mongoose')
const Note = require('../models/Note')
const Student = require('../models/Student')
const Formation = require('../models/Formation')
const Classe = require('../models/Classe')

const champsAutorises = [
  'etudiant',
  'formation',
  'classe',
  'matiere',
  'note',
  'coefficient',
  'typeEvaluation',
  'dateEvaluation',
  'appreciation',
]

// Vérifier les identifiants MongoDB
const identifiantValide = (id) => {
  return mongoose.Types.ObjectId.isValid(id)
}

// Vérifier les références avant l'enregistrement
const verifierReferences = (etudiant, formation, classe, res) => {
  return Promise.all([
    Student.findById(etudiant),
    Formation.findById(formation),
    Classe.findById(classe),
  ]).then(([etudiantExiste, formationExiste, classeExiste]) => {
    if (!etudiantExiste) {
      res.status(404).json({ message: 'Étudiant introuvable.' })
      return null
    }

    if (!formationExiste) {
      res.status(404).json({ message: 'Formation introuvable.' })
      return null
    }

    if (!classeExiste) {
      res.status(404).json({ message: 'Classe introuvable.' })
      return null
    }

    if (
      String(classeExiste.formation) !==
      String(formationExiste._id)
    ) {
      res.status(400).json({
        message: "La classe sélectionnée n'appartient pas à cette formation.",
      })
      return null
    }

    return {
      etudiantExiste,
      formationExiste,
      classeExiste,
    }
  })
}

// Gestion des erreurs
const gererErreur = (error, res, operation) => {
  console.error(`Erreur lors de ${operation} :`, error.message)

  if (res.headersSent) return

  if (
    error.name === 'ValidationError' ||
    error.name === 'CastError'
  ) {
    return res.status(400).json({
      message: 'Les données fournies sont invalides.',
    })
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Cette note existe déjà.',
    })
  }

  res.status(500).json({
    message: `Une erreur est survenue lors de ${operation}.`,
  })
}

// Ajouter une note
exports.ajouterNote = (req, res) => {
  const {
    etudiant,
    formation,
    classe,
    matiere,
    note,
    coefficient,
    typeEvaluation,
    dateEvaluation,
    appreciation,
  } = req.body

  if (
    !etudiant ||
    !formation ||
    !classe ||
    !matiere ||
    note === undefined ||
    !typeEvaluation
  ) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs obligatoires.',
    })
  }

  if (
    !identifiantValide(etudiant) ||
    !identifiantValide(formation) ||
    !identifiantValide(classe)
  ) {
    return res.status(400).json({
      message: 'Un ou plusieurs identifiants sont invalides.',
    })
  }

  if (
    typeof note !== 'number' ||
    !Number.isFinite(note) ||
    note < 0 ||
    note > 20
  ) {
    return res.status(400).json({
      message: 'La note doit être comprise entre 0 et 20.',
    })
  }

  if (
    coefficient !== undefined &&
    (
      typeof coefficient !== 'number' ||
      !Number.isFinite(coefficient) ||
      coefficient <= 0
    )
  ) {
    return res.status(400).json({
      message: 'Le coefficient doit être supérieur à 0.',
    })
  }

  if (
    dateEvaluation !== undefined &&
    Number.isNaN(new Date(dateEvaluation).getTime())
  ) {
    return res.status(400).json({
      message: "La date d'évaluation est invalide.",
    })
  }

  verifierReferences(etudiant, formation, classe, res)
    .then((references) => {
      if (!references) return null

      return Note.create({
        etudiant,
        formation,
        classe,
        matiere,
        note,
        coefficient,
        typeEvaluation,
        dateEvaluation,
        appreciation,
      })
    })
    .then((nouvelleNote) => {
      if (!nouvelleNote) return

      res.status(201).json({
        message: 'Note enregistrée avec succès.',
        note: nouvelleNote,
      })
    })
    .catch((error) => {
      gererErreur(error, res, "l'enregistrement")
    })
}

// Obtenir toutes les notes
exports.obtenirNotes = (req, res) => {
  Note.find()
    .populate('etudiant', 'nom prenom matricule')
    .populate('formation', 'nom niveau')
    .populate('classe', 'nom niveau')
    .sort({ dateEvaluation: -1 })
    .then((notes) => {
      res.status(200).json({
        message: 'Liste des notes récupérée avec succès.',
        total: notes.length,
        notes,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la récupération des notes')
    })
}

// Modifier une note
exports.modifierNote = (req, res) => {
  const { id } = req.params
  const donnees = { ...req.body }

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de note invalide.',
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
    donnees.note !== undefined &&
    (
      typeof donnees.note !== 'number' ||
      !Number.isFinite(donnees.note) ||
      donnees.note < 0 ||
      donnees.note > 20
    )
  ) {
    return res.status(400).json({
      message: 'La note doit être comprise entre 0 et 20.',
    })
  }

  if (
    donnees.coefficient !== undefined &&
    (
      typeof donnees.coefficient !== 'number' ||
      !Number.isFinite(donnees.coefficient) ||
      donnees.coefficient <= 0
    )
  ) {
    return res.status(400).json({
      message: 'Le coefficient doit être supérieur à 0.',
    })
  }

  if (
    donnees.dateEvaluation !== undefined &&
    Number.isNaN(new Date(donnees.dateEvaluation).getTime())
  ) {
    return res.status(400).json({
      message: "La date d'évaluation est invalide.",
    })
  }

  const identifiants = ['etudiant', 'formation', 'classe']

  for (const champ of identifiants) {
    if (
      donnees[champ] !== undefined &&
      !identifiantValide(donnees[champ])
    ) {
      return res.status(400).json({
        message: `Identifiant ${champ} invalide.`,
      })
    }
  }

  Note.findById(id)
    .then((noteExistante) => {
      if (!noteExistante) {
        res.status(404).json({
          message: 'Note introuvable.',
        })
        return null
      }

      const etudiantId =
        donnees.etudiant || noteExistante.etudiant

      const formationId =
        donnees.formation || noteExistante.formation

      const classeId =
        donnees.classe || noteExistante.classe

      return verifierReferences(
        etudiantId,
        formationId,
        classeId,
        res
      )
    })
    .then((references) => {
      if (!references) return null

      return Note.findByIdAndUpdate(id, donnees, {
        new: true,
        runValidators: true,
        context: 'query',
      })
        .populate('etudiant', 'nom prenom matricule')
        .populate('formation', 'nom niveau')
        .populate('classe', 'nom niveau')
    })
    .then((noteModifiee) => {
      if (!noteModifiee) return

      res.status(200).json({
        message: 'Note modifiée avec succès.',
        note: noteModifiee,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la modification')
    })
}

// Supprimer une note
exports.supprimerNote = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de note invalide.',
    })
  }

  Note.findByIdAndDelete(id)
    .then((noteSupprimee) => {
      if (!noteSupprimee) {
        return res.status(404).json({
          message: 'Note introuvable.',
        })
      }

      res.status(200).json({
        message: 'Note supprimée avec succès.',
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la suppression')
    })
}
