
const express = require('express')
const router = express.Router()

const {
  ajouterNotification,
  obtenirNotifications,
  marquerCommeLue,
  marquerToutesCommeLues,
  supprimerNotification,
} = require('../controllers/notificationController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes nécessitent une authentification
router.use(protegerRoute)

// Consulter ses notifications
router.get('/', obtenirNotifications)

// Envoyer une notification (Administrateur uniquement)
router.post(
  '/',
  autoriserRoles('Administrateur'),
  ajouterNotification
)

// Marquer toutes ses notifications comme lues
router.patch('/toutes/lues', marquerToutesCommeLues)

// Marquer une notification comme lue
router.patch('/:id/lue', marquerCommeLue)

// Supprimer une notification
router.delete('/:id', supprimerNotification)

module.exports = router
