
const express = require('express')
const router = express.Router()

const {
  ajouterPresence,
  obtenirPresences,
  modifierPresence,
  supprimerPresence,
} = require('../controllers/presenceController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes nécessitent une authentification
router.use(protegerRoute)

// Consulter les présences
router.get(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant'
  ),
  obtenirPresences
)

// Enregistrer une présence
router.post(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Enseignant'
  ),
  ajouterPresence
)

// Modifier une présence
router.put(
  '/:id',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Enseignant'
  ),
  modifierPresence
)

// Supprimer une présence
router.delete(
  '/:id',
  autoriserRoles('Administrateur'),
  supprimerPresence
)

module.exports = router
