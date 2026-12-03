
const User = require('../models/User')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

// Inscription d'un utilisateur
const inscrireUtilisateur = (req, res) => {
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

  if (typeof motDePasse !== 'string' || motDePasse.length < 8) {
    return res.status(400).json({
      message: 'Le mot de passe doit contenir au moins 8 caractères.',
    })
  }

  const emailNormalise = email.trim().toLowerCase()
  const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!emailValide.test(emailNormalise)) {
    return res.status(400).json({
      message: 'Adresse email invalide.',
    })
  }

  User.findOne({ email: emailNormalise })
    .then((utilisateurExistant) => {
      if (utilisateurExistant) {
        return res.status(409).json({
          message: 'Cette adresse email est déjà utilisée.',
        })
      }

      const nouvelUtilisateur = new User({
        nom: nom.trim(),
        prenom: prenom.trim(),
        email: emailNormalise,
        telephone: telephone.trim(),
        motDePasse,
        role,
        fonction,
      })

      return nouvelUtilisateur.save()
    })
    .then((utilisateurEnregistre) => {
      if (!utilisateurEnregistre) return

      return res.status(201).json({
        message: 'Utilisateur créé avec succès.',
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
      console.error('Erreur lors de l’inscription :', error.message)

      if (error.code === 11000) {
        return res.status(409).json({
          message: 'Cette adresse email est déjà utilisée.',
        })
      }

      if (
        error.name === 'ValidationError' ||
        error.name === 'CastError'
      ) {
        return res.status(400).json({
          message: 'Les données fournies sont invalides.',
        })
      }

      return res.status(500).json({
        message: 'Une erreur est survenue lors de la création du compte.',
      })
    })
}

// Connexion d'un utilisateur
const connecterUtilisateur = (req, res) => {
  const { email, motDePasse } = req.body

  if (
    !email ||
    !motDePasse ||
    typeof email !== 'string' ||
    typeof motDePasse !== 'string'
  ) {
    return res.status(400).json({
      message: 'Veuillez renseigner votre email et votre mot de passe.',
    })
  }

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET est absent du fichier .env')

    return res.status(500).json({
      message: 'Configuration du serveur incorrecte.',
    })
  }

  const emailNormalise = email.trim().toLowerCase()

  User.findOne({ email: emailNormalise })
    .select('+motDePasse')
    .then((utilisateur) => {
      if (!utilisateur) {
        return res.status(401).json({
          message: 'Email ou mot de passe incorrect.',
        })
      }

      if (!utilisateur.actif) {
        return res.status(403).json({
          message: 'Ce compte est désactivé.',
        })
      }

      return bcrypt.compare(motDePasse, utilisateur.motDePasse)
        .then((motDePasseCorrect) => {
          if (!motDePasseCorrect) {
            return res.status(401).json({
              message: 'Email ou mot de passe incorrect.',
            })
          }

          const token = jwt.sign(
            {
              id: utilisateur._id,
              role: utilisateur.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
          )

          return res.status(200).json({
            message: 'Connexion réussie.',
            token,
            utilisateur: {
              id: utilisateur._id,
              nom: utilisateur.nom,
              prenom: utilisateur.prenom,
              email: utilisateur.email,
              telephone: utilisateur.telephone,
              role: utilisateur.role,
              fonction: utilisateur.fonction,
            },
          })
        })
    })
    .catch((error) => {
      console.error('Erreur de connexion :', error.message)

      return res.status(500).json({
        message: 'Une erreur est survenue lors de la connexion.',
      })
    })
}

// Changer le mot de passe de l'utilisateur connecté
const changerMotDePasse = (req, res) => {
  const {
    ancienMotDePasse,
    nouveauMotDePasse,
    confirmationMotDePasse,
  } = req.body

  if (
    !ancienMotDePasse ||
    !nouveauMotDePasse ||
    !confirmationMotDePasse
  ) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs.',
    })
  }

  if (
    typeof ancienMotDePasse !== 'string' ||
    typeof nouveauMotDePasse !== 'string' ||
    typeof confirmationMotDePasse !== 'string'
  ) {
    return res.status(400).json({
      message: 'Les données fournies sont invalides.',
    })
  }

  if (nouveauMotDePasse.length < 8) {
    return res.status(400).json({
      message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
    })
  }

  if (nouveauMotDePasse !== confirmationMotDePasse) {
    return res.status(400).json({
      message: 'Les deux nouveaux mots de passe ne correspondent pas.',
    })
  }

  if (ancienMotDePasse === nouveauMotDePasse) {
    return res.status(400).json({
      message: 'Le nouveau mot de passe doit être différent de l’ancien.',
    })
  }

  User.findById(req.utilisateur.id)
    .select('+motDePasse')
    .then((utilisateur) => {
      if (!utilisateur || !utilisateur.actif) {
        return res.status(404).json({
          message: 'Utilisateur introuvable ou compte désactivé.',
        })
      }

      return utilisateur.comparerMotDePasse(ancienMotDePasse)
        .then((motDePasseCorrect) => {
          if (!motDePasseCorrect) {
            return res.status(401).json({
              message: 'Votre ancien mot de passe est incorrect.',
            })
          }

          utilisateur.motDePasse = nouveauMotDePasse

          return utilisateur.save().then(() => {
            return res.status(200).json({
              message: 'Votre mot de passe a été modifié avec succès.',
            })
          })
        })
    })
    .catch((error) => {
      console.error('Erreur de changement de mot de passe :', error.message)

      return res.status(500).json({
        message: 'Une erreur est survenue lors du changement de mot de passe.',
      })
    })
}

// Récupérer les préférences de notification
const obtenirPreferencesNotifications = (req, res) => {
  User.findById(req.utilisateur.id)
    .select('preferencesNotifications')
    .then((utilisateur) => {
      if (!utilisateur) {
        return res.status(404).json({
          message: 'Utilisateur introuvable.',
        })
      }

      return res.status(200).json({
        preferences: utilisateur.preferencesNotifications,
        message: 'Préférences récupérées avec succès.',
      })
    })
    .catch((error) => {
      console.error('Erreur récupération préférences :', error.message)

      return res.status(500).json({
        message: 'Erreur lors de la récupération des préférences.',
      })
    })
}

// Modifier les préférences de notification
const modifierPreferencesNotifications = (req, res) => {
  const champsAutorises = [
    'inscriptions',
    'paiements',
    'presences',
    'notes',
    'systeme',
  ]

  const preferences = req.body

  if (
    !preferences ||
    typeof preferences !== 'object' ||
    Array.isArray(preferences)
  ) {
    return res.status(400).json({
      message: 'Données des préférences invalides.',
    })
  }

  const champs = Object.keys(preferences)

  if (
    champs.length === 0 ||
    champs.some((champ) => !champsAutorises.includes(champ))
  ) {
    return res.status(400).json({
      message: 'Les préférences envoyées sont invalides.',
    })
  }

  if (champs.some((champ) => typeof preferences[champ] !== 'boolean')) {
    return res.status(400).json({
      message: 'Chaque préférence doit être activée ou désactivée.',
    })
  }

  User.findById(req.utilisateur.id)
    .then((utilisateur) => {
      if (!utilisateur) {
        return res.status(404).json({
          message: 'Utilisateur introuvable.',
        })
      }

      champs.forEach((champ) => {
        utilisateur.set(
          `preferencesNotifications.${champ}`,
          preferences[champ]
        )
      })

      return utilisateur.save().then(() => {
        return res.status(200).json({
          preferences: utilisateur.preferencesNotifications,
          message: 'Préférences mises à jour avec succès.',
        })
      })
    })
    .catch((error) => {
      console.error('Erreur modification préférences :', error.message)

      return res.status(500).json({
        message: 'Erreur lors de la modification des préférences.',
      })
    })
}

module.exports = {
  inscrireUtilisateur,
  connecterUtilisateur,
  changerMotDePasse,
  obtenirPreferencesNotifications,
  modifierPreferencesNotifications,
}
