const express = require('express')

const router = express.Router()

const {
  ajouterInscription,
  obtenirInscriptions,
  modifierInscription,
  supprimerInscription,
} = require('../controllers/inscriptionController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes nécessitent une authentification
router.use(protegerRoute)

// Consulter les inscriptions
router.get(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant'
  ),
  obtenirInscriptions
)

// Ajouter une inscription
router.post(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire'
  ),
  ajouterInscription
)

// Modifier une inscription
router.put(
  '/:id',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique'
  ),
  modifierInscription
)

// Supprimer une inscription
router.delete(
  '/:id',
  autoriserRoles('Administrateur'),
  supprimerInscription
)

module.exports = router