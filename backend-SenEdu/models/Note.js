const mongoose = require('mongoose')

const noteSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, "L'étudiant est obligatoire."],
    },

    formation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Formation',
      required: [true, 'La formation est obligatoire.'],
    },

    classe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classe',
      required: [true, 'La classe est obligatoire.'],
    },

    matiere: {
      type: String,
      required: [true, 'La matière est obligatoire.'],
      trim: true,
      maxlength: [100, 'La matière ne doit pas dépasser 100 caractères.'],
    },

    note: {
      type: Number,
      required: [true, 'La note est obligatoire.'],
      min: [0, 'La note ne peut pas être inférieure à 0.'],
      max: [20, 'La note ne peut pas dépasser 20.'],
      validate: {
        validator: (value) => Number.isFinite(value),
        message: 'La note doit être un nombre valide.',
      },
    },

    coefficient: {
      type: Number,
      required: [true, 'Le coefficient est obligatoire.'],
      default: 1,
      min: [0.1, 'Le coefficient doit être supérieur ou égal à 0.1.'],
      validate: {
        validator: (value) => Number.isFinite(value),
        message: 'Le coefficient doit être un nombre valide.',
      },
    },

    typeEvaluation: {
      type: String,
      enum: {
        values: ['Devoir', 'Composition', 'Examen', 'TP'],
        message: "Le type d'évaluation est invalide.",
      },
      required: [true, "Le type d'évaluation est obligatoire."],
    },

    dateEvaluation: {
      type: Date,
      required: true,
      default: Date.now,
    },

    appreciation: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, "L'appréciation ne doit pas dépasser 500 caractères."],
    },
  },
  {
    timestamps: true,
  }
)

// Optimiser les recherches de notes
noteSchema.index({
  etudiant: 1,
  classe: 1,
  matiere: 1,
  dateEvaluation: -1,
})

noteSchema.index({ formation: 1, dateEvaluation: -1 })

module.exports = mongoose.model('Note', noteSchema)