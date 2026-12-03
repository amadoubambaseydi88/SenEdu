const express = require('express')
const router = express.Router()

const {
  obtenirParametres,
} = require('../controllers/parametreController')

const protegerRoute = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

router.use(protegerRoute)

router.get(
  '/',
  autoriserRoles('Administrateur'),
  obtenirParametres
)

module.exports = router