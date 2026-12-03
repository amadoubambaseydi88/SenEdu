const mongoose = require('mongoose')

const studentSchema = new mongoose.Schema(
  {
    matricule: {
      type: String,
      required: [true, 'Le matricule est obligatoire.'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [30, 'Le matricule ne doit pas dépasser 30 caractères.'],
    },

    nom: {
      type: String,
      required: [true, 'Le nom est obligatoire.'],
      trim: true,
      maxlength: [100, 'Le nom ne doit pas dépasser 100 caractères.'],
    },

    prenom: {
      type: String,
      required: [true, 'Le prénom est obligatoire.'],
      trim: true,
      maxlength: [100, 'Le prénom ne doit pas dépasser 100 caractères.'],
    },

    dateNaissance: {
      type: Date,
      required: [true, 'La date de naissance est obligatoire.'],
      validate: {
        validator: (value) =>
          value instanceof Date &&
          !Number.isNaN(value.getTime()) &&
          value <= new Date(),
        message: 'La date de naissance est invalide ou située dans le futur.',
      },
    },

    sexe: {
      type: String,
      required: [true, 'Le sexe est obligatoire.'],
      enum: {
        values: ['Masculin', 'Féminin'],
        message: 'Le sexe doit être Masculin ou Féminin.',
      },
    },

    telephone: {
      type: String,
      required: [true, 'Le numéro de téléphone est obligatoire.'],
      trim: true,
      maxlength: [20, 'Le numéro de téléphone est trop long.'],
    },

    adresse: {
      type: String,
      trim: true,
      default: '',
      maxlength: [250, "L'adresse ne doit pas dépasser 250 caractères."],
    },

    nomTuteur: {
      type: String,
      trim: true,
      default: '',
      maxlength: [150, 'Le nom du tuteur ne doit pas dépasser 150 caractères.'],
    },

    telephoneTuteur: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20, 'Le téléphone du tuteur est trop long.'],
    },

    formation: {
      type: String,
      required: [true, 'La formation est obligatoire.'],
      trim: true,
      maxlength: [150, 'La formation ne doit pas dépasser 150 caractères.'],
    },

    classe: {
      type: String,
      required: [true, 'La classe est obligatoire.'],
      trim: true,
      maxlength: [100, 'La classe ne doit pas dépasser 100 caractères.'],
    },

    dateInscription: {
      type: Date,
      required: true,
      default: Date.now,
    },

    statut: {
      type: String,
      enum: {
        values: ['Actif', 'Suspendu', 'Diplômé', 'Abandonné'],
        message: "Le statut de l'étudiant est invalide.",
      },
      default: 'Actif',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

// Optimiser les recherches par formation et classe
studentSchema.index({ formation: 1, classe: 1 })

module.exports = mongoose.model('Student', studentSchema)