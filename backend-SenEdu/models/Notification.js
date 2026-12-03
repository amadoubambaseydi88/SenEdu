const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema(
  {
    destinataire: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le destinataire est obligatoire.'],
    },

    titre: {
      type: String,
      required: [true, 'Le titre est obligatoire.'],
      trim: true,
      maxlength: [150, 'Le titre ne doit pas dépasser 150 caractères.'],
    },

    message: {
      type: String,
      required: [true, 'Le message est obligatoire.'],
      trim: true,
      maxlength: [1000, 'Le message ne doit pas dépasser 1000 caractères.'],
    },

    type: {
      type: String,
      enum: {
        values: ['Information', 'Succès', 'Alerte', 'Urgent'],
        message: 'Le type de notification est invalide.',
      },
      default: 'Information',
      required: true,
    },

    lu: {
      type: Boolean,
      default: false,
    },

    dateLecture: {
      type: Date,
      default: null,
      validate: {
        validator: (value) =>
          value === null ||
          (value instanceof Date && !Number.isNaN(value.getTime())),
        message: 'La date de lecture est invalide.',
      },
    },
  },
  {
    timestamps: true,
  }
)

// Optimiser la récupération des notifications d'un utilisateur
notificationSchema.index({ destinataire: 1, createdAt: -1 })

// Optimiser le filtrage des notifications non lues
notificationSchema.index({ destinataire: 1, lu: 1 })

module.exports = mongoose.model('Notification', notificationSchema)