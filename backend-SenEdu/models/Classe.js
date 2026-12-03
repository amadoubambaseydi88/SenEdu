const mongoose = require('mongoose')

const classeSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom de la classe est obligatoire.'],
      trim: true,
      maxlength: [100, 'Le nom ne doit pas dépasser 100 caractères.'],
    },

    formation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Formation',
      required: [true, 'La formation est obligatoire.'],
    },

    niveau: {
      type: String,
      required: [true, 'Le niveau est obligatoire.'],
      trim: true,
      maxlength: [100, 'Le niveau ne doit pas dépasser 100 caractères.'],
    },

    anneeScolaire: {
      type: String,
      required: [true, "L'année scolaire est obligatoire."],
      trim: true,
      match: [
        /^\d{4}-\d{4}$/,
        "L'année scolaire doit respecter le format 2026-2027.",
      ],
    },

    capacite: {
      type: Number,
      required: [true, 'La capacité de la classe est obligatoire.'],
      min: [1, 'La capacité doit être au minimum de 1.'],
      validate: {
        validator: (value) =>
          Number.isInteger(value) && Number.isFinite(value),
        message: 'La capacité doit être un nombre entier valide.',
      },
    },

    statut: {
      type: String,
      enum: {
        values: ['Active', 'Inactive'],
        message: 'Le statut de la classe est invalide.',
      },
      default: 'Active',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

// Optimiser les recherches de classes
classeSchema.index({ formation: 1, anneeScolaire: 1 })

module.exports = mongoose.model('Classe', classeSchema)