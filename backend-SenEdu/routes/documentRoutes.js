
const express = require('express')
const router = express.Router()

const {
  ajouterDocument,
  obtenirDocuments,
  modifierDocument,
  supprimerDocument,
} = require('../controllers/documentController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes nécessitent une authentification
router.use(protegerRoute)

// Consulter les documents
router.get(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire'
  ),
  obtenirDocuments
)

// Ajouter un document
router.post(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire'
  ),
  ajouterDocument
)

// Modifier un document
router.put(
  '/:id',
  autoriserRoles('Administrateur', 'Responsable pédagogique'),
  modifierDocument
)

// Supprimer un document
router.delete(
  '/:id',
  autoriserRoles('Administrateur'),
  supprimerDocument
)

module.exports = router
