
const mongoose = require('mongoose')
const Notification = require('../models/Notification')
const User = require('../models/User')

// Gestion centralisée des erreurs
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

  return res.status(500).json({
    message: `Une erreur est survenue lors de ${operation}.`,
  })
}

// Vérifier l'identifiant d'une notification
const verifierId = (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      message: 'Identifiant de notification invalide.',
    })
    return false
  }

  return true
}

// Vérifier l'utilisateur connecté
const obtenirIdUtilisateur = (req, res) => {
  const id = req.utilisateur && (
    req.utilisateur.id || req.utilisateur._id
  )

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    res.status(401).json({
      message: 'Utilisateur non authentifié.',
    })
    return null
  }

  return id
}

// Identifier la catégorie correspondant au type de notification
const obtenirCategoriePreference = (type) => {
  const typeNormalise = String(type || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

  if (typeNormalise.includes('inscription')) {
    return 'inscriptions'
  }

  if (typeNormalise.includes('paiement')) {
    return 'paiements'
  }

  if (typeNormalise.includes('presence') ||
      typeNormalise.includes('absenc') ||
      typeNormalise.includes('retard')) {
    return 'presences'
  }

  if (typeNormalise.includes('note') ||
      typeNormalise.includes('resultat')) {
    return 'notes'
  }

  if (typeNormalise.includes('system')) {
    return 'systeme'
  }

  return null
}

// Ajouter une notification
exports.ajouterNotification = (req, res) => {
  const { destinataire, titre, message, type } = req.body

  if (!destinataire || !titre || !message || !type) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs obligatoires.',
    })
  }

  if (!mongoose.Types.ObjectId.isValid(destinataire)) {
    return res.status(400).json({
      message: 'Identifiant du destinataire invalide.',
    })
  }

  User.findById(destinataire)
    .select('preferencesNotifications')
    .then((utilisateur) => {
      if (!utilisateur) {
        return res.status(404).json({
          message: 'Utilisateur introuvable.',
        })
      }

      const categorie = obtenirCategoriePreference(type)

      if (
        categorie &&
        utilisateur.preferencesNotifications &&
        utilisateur.preferencesNotifications[categorie] === false
      ) {
        return res.status(200).json({
          message: 'Notification non envoyée : cette catégorie est désactivée par le destinataire.',
          ignoree: true,
        })
      }

      return Notification.create({
        destinataire,
        titre,
        message,
        type,
      })
    })
    .then((notification) => {
      if (!notification || res.headersSent) return

      return res.status(201).json({
        message: 'Notification envoyée avec succès.',
        notification,
      })
    })
    .catch((error) => {
      gererErreur(error, res, "l'envoi de la notification")
    })
}

// Obtenir les notifications de l'utilisateur connecté
exports.obtenirNotifications = (req, res) => {
  const utilisateurId = obtenirIdUtilisateur(req, res)

  if (!utilisateurId) return

  Notification.find({ destinataire: utilisateurId })
    .sort({ createdAt: -1 })
    .then((notifications) => {
      res.status(200).json({
        message: 'Notifications récupérées avec succès.',
        total: notifications.length,
        notifications,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la récupération des notifications')
    })
}

// Marquer une notification comme lue
exports.marquerCommeLue = (req, res) => {
  const utilisateurId = obtenirIdUtilisateur(req, res)

  if (!utilisateurId) return

  const { id } = req.params

  if (!verifierId(id, res)) return

  Notification.findOneAndUpdate(
    {
      _id: id,
      destinataire: utilisateurId,
    },
    {
      $set: {
        lu: true,
        dateLecture: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .then((notification) => {
      if (!notification) {
        return res.status(404).json({
          message: 'Notification introuvable.',
        })
      }

      return res.status(200).json({
        message: 'Notification marquée comme lue.',
        notification,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la modification de la notification')
    })
}

// Marquer toutes les notifications comme lues
exports.marquerToutesCommeLues = (req, res) => {
  const utilisateurId = obtenirIdUtilisateur(req, res)

  if (!utilisateurId) return

  Notification.updateMany(
    {
      destinataire: utilisateurId,
      lu: false,
    },
    {
      $set: {
        lu: true,
        dateLecture: new Date(),
      },
    },
    {
      runValidators: true,
    }
  )
    .then((resultat) => {
      res.status(200).json({
        message: 'Toutes les notifications ont été marquées comme lues.',
        totalModifie: resultat.modifiedCount,
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la modification des notifications')
    })
}

// Supprimer une notification
exports.supprimerNotification = (req, res) => {
  const utilisateurId = obtenirIdUtilisateur(req, res)

  if (!utilisateurId) return

  const { id } = req.params

  if (!verifierId(id, res)) return

  Notification.findOneAndDelete({
    _id: id,
    destinataire: utilisateurId,
  })
    .then((notification) => {
      if (!notification) {
        return res.status(404).json({
          message: 'Notification introuvable.',
        })
      }

      return res.status(200).json({
        message: 'Notification supprimée avec succès.',
      })
    })
    .catch((error) => {
      gererErreur(error, res, 'la suppression de la notification')
    })
}
