const mongoose = require('mongoose')
const Classe = require('../models/Classe')
const Formation = require('../models/Formation')
const Student = require('../models/Student')
const Note = require('../models/Note')
const Presence = require('../models/Presence')

const champsAutorises = [
  'nom',
  'formation',
  'niveau',
  'anneeScolaire',
  'capacite',
  'statut',
]

const identifiantValide = (id) =>
  mongoose.Types.ObjectId.isValid(id)

const gererErreur = (error, res, operation) => {
  console.error(`Erreur lors de ${operation} :`, error.message)

  if (res.headersSent) return

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Cette classe existe déjà.',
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
    message: `Une erreur est survenue lors de ${operation}.`,
  })
}

// Vérifier les données de la classe
const validerDonnees = (donnees, res) => {
  if (
    donnees.capacite !== undefined &&
    (
      !Number.isFinite(Number(donnees.capacite)) ||
      !Number.isInteger(Number(donnees.capacite)) ||
      Number(donnees.capacite) < 1
    )
  ) {
    res.status(400).json({
      message:
        'La capacité doit être un nombre entier supérieur ou égal à 1.',
    })

    return false
  }

  if (
    donnees.formation !== undefined &&
    !identifiantValide(donnees.formation)
  ) {
    res.status(400).json({
      message: 'Identifiant de formation invalide.',
    })

    return false
  }

  return true
}

// Vérifier l'existence d'une formation
const verifierFormation = (id, res) => {
  return Formation.findById(id).then((formation) => {
    if (!formation) {
      res.status(404).json({
        message: 'Formation introuvable.',
      })

      return false
    }

    return true
  })
}

// Ajouter une classe
const ajouterClasse = (req, res) => {
  const {
    nom,
    formation,
    niveau,
    anneeScolaire,
    capacite,
  } = req.body

  if (
    !nom ||
    !formation ||
    !niveau ||
    !anneeScolaire ||
    capacite === undefined
  ) {
    return res.status(400).json({
      message: 'Veuillez remplir tous les champs obligatoires.',
    })
  }

  if (!validerDonnees({ formation, capacite }, res)) return

  verifierFormation(formation, res)
    .then((formationValide) => {
      if (!formationValide) return null

      return Classe.create({
        nom,
        formation,
        niveau,
        anneeScolaire,
        capacite,
      })
    })
    .then((classeEnregistree) => {
      if (!classeEnregistree) return

      return res.status(201).json({
        message: 'Classe créée avec succès.',
        classe: classeEnregistree,
      })
    })
    .catch((error) =>
      gererErreur(error, res, 'la création de la classe')
    )
}

// Lister les classes
const obtenirClasses = (req, res) => {
  Classe.find()
    .populate('formation', 'nom niveau')
    .sort({ createdAt: -1 })
    .then((classes) => {
      res.status(200).json({
        message: 'Liste des classes récupérée avec succès.',
        total: classes.length,
        classes,
      })
    })
    .catch((error) =>
      gererErreur(error, res, 'la récupération des classes')
    )
}

// Modifier une classe
const modifierClasse = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de classe invalide.',
    })
  }

  const donnees = {}

  Object.keys(req.body).forEach((champ) => {
    if (champsAutorises.includes(champ)) {
      donnees[champ] = req.body[champ]
    }
  })

  if (Object.keys(donnees).length === 0) {
    return res.status(400).json({
      message: 'Aucune donnée valide à modifier.',
    })
  }

  if (!validerDonnees(donnees, res)) return

  Classe.findById(id)
    .then((classeExistante) => {
      if (!classeExistante) {
        res.status(404).json({
          message: 'Classe introuvable.',
        })

        return null
      }

      if (donnees.formation === undefined) {
        return true
      }

      return verifierFormation(donnees.formation, res)
    })
    .then((classeValide) => {
      if (!classeValide) return null

      return Classe.findByIdAndUpdate(id, donnees, {
        returnDocument: 'after',
        runValidators: true,
        context: 'query',
      }).populate('formation', 'nom niveau')
    })
    .then((classeModifiee) => {
      if (!classeModifiee) return

      return res.status(200).json({
        message: 'Classe modifiée avec succès.',
        classe: classeModifiee,
      })
    })
    .catch((error) =>
      gererErreur(error, res, 'la modification de la classe')
    )
}

// Supprimer une classe
const supprimerClasse = (req, res) => {
  const { id } = req.params

  if (!identifiantValide(id)) {
    return res.status(400).json({
      message: 'Identifiant de classe invalide.',
    })
  }

  Classe.findById(id)
    .then((classeExistante) => {
      if (!classeExistante) {
        res.status(404).json({
          message: 'Classe introuvable.',
        })

        return null
      }

      return Promise.all([
        Student.exists({ classe: id }),
        Note.exists({ classe: id }),
        Presence.exists({ classe: id }),
      ])
    })
    .then((relations) => {
      if (!relations) return null

      const classeUtilisee = relations.some(Boolean)

      if (classeUtilisee) {
        res.status(409).json({
          message:
            'Impossible de supprimer cette classe : elle est associée à des étudiants, des notes ou des présences.',
        })

        return null
      }

      return Classe.findByIdAndDelete(id)
    })
    .then((classeSupprimee) => {
      if (!classeSupprimee) return

      return res.status(200).json({
        message: 'Classe supprimée avec succès.',
      })
    })
    .catch((error) =>
      gererErreur(error, res, 'la suppression de la classe')
    )
}

module.exports = {
  ajouterClasse,
  obtenirClasses,
  modifierClasse,
  supprimerClasse,
}