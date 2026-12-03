const mongoose = require('mongoose')

const documentSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, "L'étudiant est obligatoire."],
    },

    nom: {
      type: String,
      required: [true, 'Le nom du document est obligatoire.'],
      trim: true,
      maxlength: [150, 'Le nom ne doit pas dépasser 150 caractères.'],
    },

    type: {
      type: String,
      enum: {
        values: [
          'CNI',
          'Diplôme',
          'Certificat',
          'Photo',
          'Reçu',
          'Autre',
        ],
        message: 'Le type de document est invalide.',
      },
      required: [true, 'Le type de document est obligatoire.'],
    },

    fichier: {
      type: String,
      required: [true, 'Le fichier est obligatoire.'],
      trim: true,
      maxlength: [500, 'Le chemin du fichier est trop long.'],
    },

    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'La description ne doit pas dépasser 500 caractères.'],
    },

    dateAjout: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

documentSchema.index({ etudiant: 1, dateAjout: -1 })

module.exports = mongoose.model('Document', documentSchema)