const mongoose = require('mongoose')

const inscriptionSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom de l'étudiant est obligatoire."],
      trim: true,
    },

    telephone: {
      type: String,
      required: [true, 'Le numéro de téléphone est obligatoire.'],
      trim: true,
    },

    formation: {
      type: String,
      required: [true, 'La formation est obligatoire.'],
      trim: true,
    },

    date: {
      type: Date,
      required: [true, "La date d'inscription est obligatoire."],
    },

    statut: {
      type: String,
      enum: ['En attente', 'Validée', 'Refusée'],
      default: 'En attente',
    },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Inscription', inscriptionSchema)