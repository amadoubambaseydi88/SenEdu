const mongoose = require('mongoose')

const formationSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom de la formation est obligatoire.'],
      trim: true,
      unique: true,
      maxlength: [150, 'Le nom ne doit pas dépasser 150 caractères.'],
    },

    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'La description ne doit pas dépasser 1000 caractères.'],
    },

    duree: {
      type: String,
      required: [true, 'La durée de la formation est obligatoire.'],
      trim: true,
      maxlength: [100, 'La durée ne doit pas dépasser 100 caractères.'],
    },

    niveau: {
      type: String,
      required: [true, 'Le niveau de la formation est obligatoire.'],
      trim: true,
      maxlength: [100, 'Le niveau ne doit pas dépasser 100 caractères.'],
    },

    fraisInscription: {
      type: Number,
      required: [true, "Les frais d'inscription sont obligatoires."],
      min: [0, "Les frais d'inscription ne peuvent pas être négatifs."],
      validate: {
        validator: (value) =>
          Number.isFinite(value) && value >= 0,
        message: "Les frais d'inscription doivent être un nombre valide et positif.",
      },
    },

    fraisScolarite: {
      type: Number,
      required: [true, 'Les frais de scolarité sont obligatoires.'],
      min: [0, 'Les frais de scolarité ne peuvent pas être négatifs.'],
      validate: {
        validator: (value) =>
          Number.isFinite(value) && value >= 0,
        message: 'Les frais de scolarité doivent être un nombre valide et positif.',
      },
    },

    statut: {
      type: String,
      enum: {
        values: ['Active', 'Inactive'],
        message: 'Le statut de la formation est invalide.',
      },
      default: 'Active',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Formation', formationSchema)