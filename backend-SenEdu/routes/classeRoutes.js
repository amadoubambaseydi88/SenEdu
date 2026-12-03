
const express = require('express')
const router = express.Router()

const {
  ajouterClasse,
  obtenirClasses,
  modifierClasse,
  supprimerClasse,
} = require('../controllers/classeController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes nécessitent une authentification
router.use(protegerRoute)

// Consulter les classes
router.get(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant'
  ),
  obtenirClasses
)

// Ajouter une classe
router.post(
  '/',
  autoriserRoles('Administrateur', 'Responsable pédagogique'),
  ajouterClasse
)

// Modifier une classe
router.put(
  '/:id',
  autoriserRoles('Administrateur', 'Responsable pédagogique'),
  modifierClasse
)

// Supprimer une classe
router.delete(
  '/:id',
  autoriserRoles('Administrateur'),
  supprimerClasse
)

module.exports = router
