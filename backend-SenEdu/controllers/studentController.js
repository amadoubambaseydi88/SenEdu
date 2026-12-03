
const mongoose = require('mongoose')
const Student = require('../models/Student')
const Paiement = require('../models/Paiement')
const Note = require('../models/Note')
const Presence = require('../models/Presence')
const Document = require('../models/Document')

const champsAutorises = [
  'matricule',
  'nom',
  'prenom',
  'dateNaissance',
  'sexe',
  'telephone',
  'adresse',
  'nomTuteur',
  'telephoneTuteur',
  'formation',
  'classe',
  'statut',
]

const identifiantValide = (id) => mongoose.Types.ObjectId.isValid(id)

const gererErreur = (res, error, operation) => {
  console.error(`Erreur lors de ${operation} :`, error.message)

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Ce matricule est déjà utilisé.',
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

  return res.status(500).json({
    message: `Une erreur est survenue lors de ${operation}.`,
  })
}

const validerDateNaissance = (date) => {
  const dateValide = new Date(date)

  return (
    !isNaN(dateValide.getTime()) &&
    dateValide <= new Date()
  )
}

// Ajouter un étudiant
const ajouterEtudiant = (req, res) => {
  const {
    matricule,
    nom,
    prenom,
    dateNaissance,
    sexe,
    telephone,
    formation,
    classe,
  } = req.body

  if (
    !matricule ||
    !nom ||
    !prenom ||
    !dateNaissance ||
    !sexe ||
    !telephone ||
    !formation ||
    !classe
  ) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs obligatoires.',
    })
  }

  if (!validerDateNaissance(dateNaissance)) {
    return res.status(400).json({
      message: 'La date de naissance est invalide.',
    })
  }

  Student.findOne({
    matricule: matricule.trim().toUpperCase(),
  })
    .then((etudiantExistant) => {
      if (etudiantExistant) {
        return res.status(409).json({
          message: 'Ce matricule est déjà utilisé.',
        })
      }

      const nouvelEtudiant = new Student({
        ...req.body,
        matricule: matricule.trim().toUpperCase(),
      })

      return nouvelEtudiant.save()
    })
    .then((etudiantEnregistre) => {
      if (!etudiantEnregistre) return

      return res.status(201).json({
        message: 'Étudiant ajouté avec succès.',
        etudiant: etudiantEnregistre,
      })
    })
    .catch((error) => gererErreur(res, error, 'ajouter l’étudiant'))
}

// Lister tous les étudiants
const obtenirEtudiants = (req, res) => {
  Student.find()
    .sort({ createdAt: -1 })
    .then((etudiants) => {
      res.status(200).json({
        message: 'Liste des étudiants récupérée avec succès.',
        total: etudiants.length,
        etudiants,
      })
    })
    .catch((error) =>
      gererErreur(res, error, 'récupérer les étudiants')
    )
}

// Modifier un étudiant
const modifierEtudiant = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant étudiant invalide.',
    })
  }

  const donneesModifiees = {}

  Object.keys(req.body).forEach((champ) => {
    if (champsAutorises.includes(champ)) {
      donneesModifiees[champ] = req.body[champ]
    }
  })

  if (Object.keys(donneesModifiees).length === 0) {
    return res.status(400).json({
      message: 'Aucune donnée valide à modifier.',
    })
  }

  if (donneesModifiees.matricule !== undefined) {
    if (
      typeof donneesModifiees.matricule !== 'string' ||
      !donneesModifiees.matricule.trim()
    ) {
      return res.status(400).json({
        message: 'Le matricule est invalide.',
      })
    }

    donneesModifiees.matricule =
      donneesModifiees.matricule.trim().toUpperCase()
  }

  if (
    donneesModifiees.dateNaissance &&
    !validerDateNaissance(donneesModifiees.dateNaissance)
  ) {
    return res.status(400).json({
      message: 'La date de naissance est invalide.',
    })
  }

  Student.findByIdAndUpdate(id, donneesModifiees, {
    new: true,
    runValidators: true,
  })
    .then((etudiantModifie) => {
      if (!etudiantModifie) {
        return res.status(404).json({
          message: 'Étudiant introuvable.',
        })
      }

      return res.status(200).json({
        message: 'Étudiant modifié avec succès.',
        etudiant: etudiantModifie,
      })
    })
    .catch((error) =>
      gererErreur(res, error, 'modifier l’étudiant')
    )
}

// Supprimer un étudiant
const supprimerEtudiant = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant étudiant invalide.',
    })
  }

  Student.findById(id)
    .then((etudiant) => {
      if (!etudiant) {
        return res.status(404).json({
          message: 'Étudiant introuvable.',
        })
      }

      return Promise.all([
        Paiement.exists({ etudiant: id }),
        Note.exists({ etudiant: id }),
        Presence.exists({ etudiant: id }),
        Document.exists({ etudiant: id }),
      ])
    })
    .then((relations) => {
      if (!relations) return

      const aDesRelations = relations.some(Boolean)

      if (aDesRelations) {
        return res.status(409).json({
          message:
            'Impossible de supprimer cet étudiant : des paiements, notes, présences ou documents lui sont associés.',
        })
      }

      return Student.findByIdAndDelete(id)
    })
    .then((etudiantSupprime) => {
      if (!etudiantSupprime) return

      return res.status(200).json({
        message: 'Étudiant supprimé avec succès.',
      })
    })
    .catch((error) =>
      gererErreur(res, error, 'supprimer l’étudiant')
    )
}

module.exports = {
  ajouterEtudiant,
  obtenirEtudiants,
  modifierEtudiant,
  supprimerEtudiant,
}
