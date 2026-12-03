
const express = require('express')

const router = express.Router()

const {
  obtenirPersonnel,
  ajouterPersonnel,
  modifierPersonnel,
  supprimerPersonnel,
  changerStatutPersonnel,
} = require('../controllers/personnelController')

const { protegerRoute } = require('../middlewares/authMiddleware')
const autoriserRoles = require('../middlewares/roleMiddleware')

// Toutes les routes du personnel sont réservées à l'Administrateur
router.use(protegerRoute)
router.use(autoriserRoles('Administrateur'))

// GET : récupérer la liste du personnel
router.get('/', obtenirPersonnel)

// POST : ajouter un membre du personnel
router.post('/', ajouterPersonnel)

// PUT : modifier un membre du personnel
router.put('/:id', modifierPersonnel)

// DELETE : supprimer un membre du personnel
router.delete('/:id', supprimerPersonnel)

// PATCH : activer ou désactiver un compte
router.patch('/:id/statut', changerStatutPersonnel)

module.exports = router
