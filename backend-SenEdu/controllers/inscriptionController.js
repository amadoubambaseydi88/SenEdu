const Inscription = require('../models/Inscription')

// Ajouter une inscription
exports.ajouterInscription = (req, res) => {
  const inscription = new Inscription({
    nom: req.body.nom,
    telephone: req.body.telephone,
    formation: req.body.formation,
    date: req.body.date,
    statut: req.body.statut || 'En attente',
  })

  inscription
    .save()
    .then((nouvelleInscription) => {
      res.status(201).json({
        message: 'Inscription ajoutée avec succès.',
        inscription: nouvelleInscription,
      })
    })
    .catch((error) => {
      res.status(400).json({
        message: "Erreur lors de l'ajout de l'inscription.",
        erreur: error.message,
      })
    })
}

// Obtenir toutes les inscriptions
exports.obtenirInscriptions = (req, res) => {
  Inscription.find()
    .sort({ createdAt: -1 })
    .then((inscriptions) => {
      res.status(200).json({
        message: 'Inscriptions récupérées avec succès.',
        inscriptions,
      })
    })
    .catch((error) => {
      res.status(500).json({
        message: 'Erreur lors de la récupération des inscriptions.',
        erreur: error.message,
      })
    })
}

// Modifier une inscription
exports.modifierInscription = (req, res) => {
  Inscription.findByIdAndUpdate(
    req.params.id,
    {
      nom: req.body.nom,
      telephone: req.body.telephone,
      formation: req.body.formation,
      date: req.body.date,
      statut: req.body.statut,
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .then((inscription) => {
      if (!inscription) {
        return res.status(404).json({
          message: 'Inscription introuvable.',
        })
      }

      return res.status(200).json({
        message: 'Inscription modifiée avec succès.',
        inscription,
      })
    })
    .catch((error) => {
      res.status(400).json({
        message: "Erreur lors de la modification de l'inscription.",
        erreur: error.message,
      })
    })
}

// Supprimer une inscription
exports.supprimerInscription = (req, res) => {
  Inscription.findByIdAndDelete(req.params.id)
    .then((inscription) => {
      if (!inscription) {
        return res.status(404).json({
          message: 'Inscription introuvable.',
        })
      }

      return res.status(200).json({
        message: 'Inscription supprimée avec succès.',
      })
    })
    .catch((error) => {
      res.status(500).json({
        message: "Erreur lors de la suppression de l'inscription.",
        erreur: error.message,
      })
    })
}