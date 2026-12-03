const express = require('express')
const router = express.Router()

const {
  inscrireUtilisateur,
  connecterUtilisateur,
  changerMotDePasse,
  obtenirPreferencesNotifications,
  modifierPreferencesNotifications,
} = require('../controllers/authController')

const { protegerRoute, autoriserRoles } = require('../middlewares/authMiddleware')

// Inscription : Administrateur uniquement
router.post(
  '/inscription',
  protegerRoute,
  autoriserRoles('Administrateur'),
  inscrireUtilisateur
)

// Connexion
router.post('/connexion', connecterUtilisateur)

// Changement de mot de passe
router.patch('/mot-de-passe', protegerRoute, changerMotDePasse)

// Préférences de notification
router.get(
  '/preferences-notifications',
  protegerRoute,
  obtenirPreferencesNotifications
)

router.patch(
  '/preferences-notifications',
  protegerRoute,
  modifierPreferencesNotifications
)

module.exports = router