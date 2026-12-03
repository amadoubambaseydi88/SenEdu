
const express = require('express')

const router = express.Router()

const {
  ajouterEtudiant,
  obtenirEtudiants,
  modifierEtudiant,
  supprimerEtudiant,
} = require('../controllers/studentController')

const { protegerRoute } = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

router.use(protegerRoute)

// Consulter les étudiants
router.get(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant',
    'Comptable'
  ),
  obtenirEtudiants
)

// Ajouter un étudiant
router.post(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire'
  ),
  ajouterEtudiant
)

// Modifier un étudiant
router.put(
  '/:id',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique'
  ),
  modifierEtudiant
)

// Supprimer un étudiant
router.delete(
  '/:id',
  autoriserRoles('Administrateur'),
  supprimerEtudiant
)

module.exports = router
