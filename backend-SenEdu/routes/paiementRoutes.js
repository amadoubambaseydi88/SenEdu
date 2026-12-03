
const express = require('express')
const router = express.Router()

const {
  ajouterPaiement,
  obtenirPaiements,
  modifierPaiement,
  supprimerPaiement,
} = require('../controllers/paiementController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes nécessitent une authentification
router.use(protegerRoute)

// Consulter les paiements
router.get(
  '/',
  autoriserRoles(
    'Administrateur',
    'Comptable',
    'Responsable pédagogique'
  ),
  obtenirPaiements
)

// Ajouter un paiement
router.post(
  '/',
  autoriserRoles('Administrateur', 'Comptable'),
  ajouterPaiement
)

// Modifier un paiement
router.put(
  '/:id',
  autoriserRoles('Administrateur', 'Comptable'),
  modifierPaiement
)

// Annuler un paiement (suppression logique)
router.delete(
  '/:id',
  autoriserRoles('Administrateur'),
  supprimerPaiement
)

module.exports = router
