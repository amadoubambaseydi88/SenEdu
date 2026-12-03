
const express = require('express')
const router = express.Router()

const {
  ajouterNote,
  obtenirNotes,
  modifierNote,
  supprimerNote,
} = require('../controllers/noteController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes nécessitent une authentification
router.use(protegerRoute)

// Consulter les notes
router.get(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Enseignant'
  ),
  obtenirNotes
)

// Ajouter une note
router.post(
  '/',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Enseignant'
  ),
  ajouterNote
)

// Modifier une note
router.put(
  '/:id',
  autoriserRoles(
    'Administrateur',
    'Responsable pédagogique',
    'Enseignant'
  ),
  modifierNote
)

// Supprimer une note
router.delete(
  '/:id',
  autoriserRoles('Administrateur'),
  supprimerNote
)

module.exports = router
