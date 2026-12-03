const User = require('../models/User')

// Obtenir la liste du personnel
const obtenirPersonnel = (req, res) => {
  User.find()
    .select('-motDePasse')
    .sort({ createdAt: -1 })
    .then((utilisateurs) => {
      res.status(200).json({
        message: 'Liste du personnel récupérée avec succès.',
        utilisateurs,
      })
    })
    .catch((error) => {
      console.error('Erreur lors de la récupération du personnel :', error.message)

      res.status(500).json({
        message: 'Une erreur est survenue lors de la récupération du personnel.',
      })
    })
}


// Ajouter un membre du personnel
const ajouterPersonnel = (req, res) => {
  const {
    nom,
    prenom,
    email,
    telephone,
    motDePasse,
    role,
    fonction,
  } = req.body

  if (!nom || !prenom || !email || !telephone || !motDePasse || !role) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs obligatoires.',
    })
  }

  if (motDePasse.length < 8) {
    return res.status(400).json({
      message: 'Le mot de passe doit contenir au moins 8 caractères.',
    })
  }

  User.findOne({ email: email.toLowerCase() })
    .then((utilisateurExistant) => {
      if (utilisateurExistant) {
        return res.status(409).json({
          message: 'Cette adresse email est déjà utilisée.',
        })
      }

      const nouvelUtilisateur = new User({
        nom,
        prenom,
        email,
        telephone,
        motDePasse,
        role,
        fonction,
      })

      return nouvelUtilisateur.save()
    })
    .then((utilisateurEnregistre) => {
      if (!utilisateurEnregistre) return

      return res.status(201).json({
        message: 'Membre du personnel ajouté avec succès.',
        utilisateur: {
          id: utilisateurEnregistre._id,
          nom: utilisateurEnregistre.nom,
          prenom: utilisateurEnregistre.prenom,
          email: utilisateurEnregistre.email,
          telephone: utilisateurEnregistre.telephone,
          role: utilisateurEnregistre.role,
          fonction: utilisateurEnregistre.fonction,
          actif: utilisateurEnregistre.actif,
        },
      })
    })
        .catch((error) => {
      console.error('Erreur lors de l’ajout du personnel :', error.message)

      if (error.code === 11000) {
        return res.status(409).json({
          message: 'Cette adresse email est déjà utilisée.',
        })
      }

      if (error.name === 'ValidationError') {
        return res.status(400).json({
          message: 'Les données fournies sont invalides.',
        })
      }

      if (!res.headersSent) {
        res.status(500).json({
          message: 'Une erreur est survenue lors de l’ajout du personnel.',
        })
      }
    })
}

// Modifier un membre du personnel
const modifierPersonnel = (req, res) => {
  const { id } = req.params
  const {
    nom,
    prenom,
    email,
    telephone,
    role,
    fonction,
    actif,
  } = req.body

  User.findById(id)
    .then((utilisateur) => {
      if (!utilisateur) {
        return res.status(404).json({
          message: 'Membre du personnel introuvable.',
        })
      }

      if (email && email.toLowerCase() !== utilisateur.email) {
        return User.findOne({ email: email.toLowerCase() })
          .then((emailExistant) => {
            if (emailExistant) {
              return res.status(409).json({
                message: 'Cette adresse email est déjà utilisée.',
              })
            }

            utilisateur.nom = nom ?? utilisateur.nom
            utilisateur.prenom = prenom ?? utilisateur.prenom
            utilisateur.email = email.toLowerCase()
            utilisateur.telephone = telephone ?? utilisateur.telephone
            utilisateur.role = role ?? utilisateur.role
            utilisateur.fonction = fonction ?? utilisateur.fonction
            utilisateur.actif = actif ?? utilisateur.actif

            return utilisateur.save()
          })
      }

      utilisateur.nom = nom ?? utilisateur.nom
      utilisateur.prenom = prenom ?? utilisateur.prenom
      utilisateur.telephone = telephone ?? utilisateur.telephone
      utilisateur.role = role ?? utilisateur.role
      utilisateur.fonction = fonction ?? utilisateur.fonction
      utilisateur.actif = actif ?? utilisateur.actif

      return utilisateur.save()
    })
    .then((utilisateurModifie) => {
      if (!utilisateurModifie) return

      res.status(200).json({
        message: 'Membre du personnel modifié avec succès.',
        utilisateur: {
          id: utilisateurModifie._id,
          nom: utilisateurModifie.nom,
          prenom: utilisateurModifie.prenom,
          email: utilisateurModifie.email,
          telephone: utilisateurModifie.telephone,
          role: utilisateurModifie.role,
          fonction: utilisateurModifie.fonction,
          actif: utilisateurModifie.actif,
        },
      })
    })
    .catch((error) => {
  console.error(
    'Erreur lors de la modification du personnel :',
    error.message
  )

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Cette adresse email est déjà utilisée.',
    })
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Les données fournies sont invalides.',
    })
  }

  res.status(500).json({
    message: 'Une erreur est survenue lors de la modification du personnel.',
  })
})
}

// Supprimer un membre du personnel
const supprimerPersonnel = (req, res) => {
  const { id } = req.params

  // Empêcher la suppression de son propre compte
  if (id === req.utilisateur.id) {
    return res.status(403).json({
      message: 'Vous ne pouvez pas supprimer votre propre compte.',
    })
  }

  User.findById(id)
    .then((utilisateur) => {
      if (!utilisateur) {
        return res.status(404).json({
          message: 'Membre du personnel introuvable.',
        })
      }

      if (utilisateur.role === 'Administrateur') {
        return User.countDocuments({ role: 'Administrateur' })
          .then((nombreAdmins) => {
            if (nombreAdmins <= 1) {
              return res.status(403).json({
                message: 'Impossible de supprimer le dernier Administrateur.',
              })
            }

            return User.findByIdAndDelete(id)
          })
      }

      return User.findByIdAndDelete(id)
    })
    .then((utilisateurSupprime) => {
      if (!utilisateurSupprime || res.headersSent) return

      res.status(200).json({
        message: 'Membre du personnel supprimé avec succès.',
      })
    })
    .catch((error) => {
      console.error('Erreur lors de la suppression :', error.message)

      if (!res.headersSent) {
        res.status(500).json({
          message: 'Une erreur est survenue lors de la suppression du personnel.',
        })
      }
    })

  // Empêcher l'Administrateur de supprimer son propre compte
  if (id === req.utilisateur.id) {
    return res.status(403).json({
      message: 'Vous ne pouvez pas supprimer votre propre compte.',
    })
  }

  User.findByIdAndDelete(id)
    .then((utilisateurSupprime) => {
      if (!utilisateurSupprime) {
        return res.status(404).json({
          message: 'Membre du personnel introuvable.',
        })
      }

      res.status(200).json({
        message: 'Membre du personnel supprimé avec succès.',
      })
    })
    .catch((error) => {
      console.error('Erreur lors de la suppression :', error.message)

      res.status(500).json({
        message: 'Une erreur est survenue lors de la suppression du personnel.',
      })
    })
}

// Activer ou désactiver un compte
const changerStatutPersonnel = (req, res) => {
  const { id } = req.params

  // Empêcher l'Administrateur de désactiver son propre compte
  if (id === req.utilisateur.id) {
    return res.status(403).json({
      message: 'Vous ne pouvez pas désactiver votre propre compte.',
    })
  }

  User.findById(id)
    .then((utilisateur) => {
      if (!utilisateur) {
        return res.status(404).json({
          message: 'Membre du personnel introuvable.',
        })
      }

      utilisateur.actif = !utilisateur.actif

      return utilisateur.save()
    })
    .then((utilisateurModifie) => {
      if (!utilisateurModifie) return

      res.status(200).json({
        message: utilisateurModifie.actif
          ? 'Compte activé avec succès.'
          : 'Compte désactivé avec succès.',
        utilisateur: {
          id: utilisateurModifie._id,
          nom: utilisateurModifie.nom,
          prenom: utilisateurModifie.prenom,
          email: utilisateurModifie.email,
          role: utilisateurModifie.role,
          actif: utilisateurModifie.actif,
        },
      })
    })
    .catch((error) => {
      console.error('Erreur lors du changement de statut :', error.message)

      res.status(500).json({
        message: 'Une erreur est survenue lors du changement de statut.',
      })
    })
}

module.exports = {
  obtenirPersonnel,
  ajouterPersonnel,
  modifierPersonnel,
  supprimerPersonnel,
  changerStatutPersonnel,
}