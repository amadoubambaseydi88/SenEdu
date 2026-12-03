
const express = require('express')

const router = express.Router()

const {
  ajouterFormation,
  obtenirFormations,
  modifierFormation,
  supprimerFormation,
} = require('../controllers/formationController')

const { protegerRoute } = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes nécessitent une authentification
router.use(protegerRoute)

// Consulter les formations
router.get(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant'
  ),
  obtenirFormations
)

// Ajouter une formation
router.post(
  '/',
  autoriserRoles('Administrateur', 'Responsable pédagogique'),
  ajouterFormation
)

// Modifier une formation
router.put(
  '/:id',
  autoriserRoles('Administrateur', 'Responsable pédagogique'),
  modifierFormation
)

// Supprimer une formation
router.delete(
  '/:id',
  autoriserRoles('Administrateur'),
  supprimerFormation
)

module.exports = router
