const express = require('express')
const router = express.Router()

const {
  obtenirRapportGeneral,
} = require('../controllers/rapportController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

router.use(protegerRoute)

// Consulter le rapport général
router.get(
  '/',
  autoriserRoles('Administrateur', 'Responsable pédagogique', 'Comptable'),
  obtenirRapportGeneral
)

module.exports = router