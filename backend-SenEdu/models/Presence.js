const mongoose = require('mongoose')

const presenceSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, "L'étudiant est obligatoire."],
    },

    classe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classe',
      required: [true, 'La classe est obligatoire.'],
    },

    date: {
      type: Date,
      required: [true, 'La date est obligatoire.'],
      default: Date.now,
      set: (value) => {
        if (!value) return value

        const date = new Date(value)

        if (Number.isNaN(date.getTime())) return value

        date.setUTCHours(0, 0, 0, 0)

        return date
      },
      validate: {
        validator: (value) =>
          value instanceof Date && !Number.isNaN(value.getTime()),
        message: 'La date de présence est invalide.',
      },
    },

    statut: {
      type: String,
      enum: {
        values: ['Présent', 'Absent', 'Retard', 'Justifié'],
        message: 'Le statut de présence est invalide.',
      },
      default: 'Présent',
      required: true,
    },

    remarque: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'La remarque ne doit pas dépasser 500 caractères.'],
    },
  },
  {
    timestamps: true,
  }
)

// Un seul enregistrement par étudiant, classe et jour
presenceSchema.index(
  { etudiant: 1, classe: 1, date: 1 },
  { unique: true }
)

module.exports = mongoose.model('Presence', presenceSchema)