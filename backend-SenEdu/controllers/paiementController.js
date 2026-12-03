
const mongoose = require('mongoose')
const Paiement = require('../models/Paiement')
const Student = require('../models/Student')

const champsAutorises = [
  'etudiant',
  'montant',
  'type',
  'modePaiement',
  'datePaiement',
  'reference',
  'statut',
]

// Vérifier les identifiants MongoDB
const identifiantValide = (id) => {
  return mongoose.Types.ObjectId.isValid(id)
}

// Vérifier l'existence de l'étudiant
const verifierEtudiant = (id, res) => {
  return Student.findById(id).then((etudiantExistant) => {
    if (!etudiantExistant) {
      res.status(404).json({
        message: 'Étudiant introuvable.',
      })
      return false
    }

    return true
  })
}

// Gestion centralisée des erreurs
const gererErreur = (error, res, operation) => {
  console.error(`Erreur lors de ${operation} :`, error.message)

  if (res.headersSent) return

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Ce paiement existe déjà.',
    })
  }

  if (
    error.name === 'ValidationError' ||
    error.name === 'CastError'
  ) {
    return res.status(400).json({
      message: 'Les données du paiement sont invalides.',
    })
  }

  res.status(500).json({
    message: `Une erreur est survenue lors de ${operation}.`,
  })
}

// Ajouter un paiement
const ajouterPaiement = (req, res) => {
  const {
    etudiant,
    montant,
    type,
    modePaiement,
    datePaiement,
    reference,
  } = req.body

  if (
    !etudiant ||
    montant === undefined ||
    !type ||
    !modePaiement
  ) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs obligatoires.',
    })
  }

  if (!identifiantValide(etudiant)) {
    return res.status(400).json({
      message: "Identifiant de l'étudiant invalide.",
    })
  }

  if (
    typeof montant !== 'number' ||
    !Number.isFinite(montant) ||
    montant <= 0
  ) {
    return res.status(400).json({
      message: 'Le montant doit être un nombre supérieur à zéro.',
    })
  }

  if (
    datePaiement !== undefined &&
    (
      !datePaiement ||
      Number.isNaN(new Date(datePaiement).getTime())
    )
  ) {
    return res.status(400).json({
      message: 'La date de paiement est invalide.',
    })
  }

  verifierEtudiant(etudiant, res)
    .then((etudiantValide) => {
      if (!etudiantValide) return null

      return Paiement.create({
        etudiant,
        montant,
        type,
        modePaiement,
        datePaiement,
        reference,
      })
    })
    .then((paiementEnregistre) => {
      if (!paiementEnregistre) return

      res.status(201).json({
        message: 'Paiement enregistré avec succès.',
        paiement: paiementEnregistre,
      })
    })
    .catch((error) => {
      gererErreur(error, res, "l'enregistrement du paiement")
    })
}

// Lister les paiements
const obtenirPaiements = (req, res) => {
  Paiement.find()
    .populate('etudiant', 'matricule nom prenom formation classe')
    .sort({ datePaiement: -1 })
    .then((paiements) => {
      res.status(200).json({
        message: 'Liste des paiements récupérée avec succès.',
        total: paiements.length,
        paiements,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la récupération des paiements')
    })
}

// Modifier un paiement
const modifierPaiement = (req, res) => {
  const { id } = req.params
  const donnees = { ...req.body }

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de paiement invalide.',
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
    donnees.montant !== undefined &&
    (
      typeof donnees.montant !== 'number' ||
      !Number.isFinite(donnees.montant) ||
      donnees.montant <= 0
    )
  ) {
    return res.status(400).json({
      message: 'Le montant doit être un nombre supérieur à zéro.',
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
    donnees.datePaiement !== undefined &&
    (
      !donnees.datePaiement ||
      Number.isNaN(new Date(donnees.datePaiement).getTime())
    )
  ) {
    return res.status(400).json({
      message: 'La date de paiement est invalide.',
    })
  }

  Paiement.findById(id)
    .then((paiementExistant) => {
      if (!paiementExistant) {
        res.status(404).json({
          message: 'Paiement introuvable.',
        })
        return null
      }

      if (donnees.etudiant === undefined) {
        return true
      }

      return verifierEtudiant(donnees.etudiant, res)
    })
    .then((paiementValide) => {
      if (!paiementValide) return null

      return Paiement.findByIdAndUpdate(id, donnees, {
        new: true,
        runValidators: true,
        context: 'query',
      }).populate('etudiant', 'matricule nom prenom formation classe')
    })
    .then((paiementModifie) => {
      if (!paiementModifie) return

      res.status(200).json({
        message: 'Paiement modifié avec succès.',
        paiement: paiementModifie,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la modification du paiement')
    })
}

// Annuler un paiement sans supprimer son historique
const supprimerPaiement = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de paiement invalide.',
    })
  }

  Paiement.findByIdAndUpdate(
    id,
    { statut: 'Annulé' },
    {
      new: true,
      runValidators: true,
    }
  )
    .then((paiementAnnule) => {
      if (!paiementAnnule) {
        return res.status(404).json({
          message: 'Paiement introuvable.',
        })
      }

      res.status(200).json({
        message: 'Paiement annulé avec succès.',
        paiement: paiementAnnule,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'l’annulation du paiement')
    })
}

module.exports = {
  ajouterPaiement,
  obtenirPaiements,
  modifierPaiement,
  supprimerPaiement,
}
