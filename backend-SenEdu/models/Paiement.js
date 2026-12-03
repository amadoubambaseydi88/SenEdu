const mongoose = require('mongoose')

const paiementSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, "L'étudiant est obligatoire."],
    },

    montant: {
      type: Number,
      required: [true, 'Le montant est obligatoire.'],
      min: [0.01, 'Le montant doit être supérieur à zéro.'],
      validate: {
        validator: (value) => Number.isFinite(value),
        message: 'Le montant doit être un nombre valide.',
      },
    },

    type: {
      type: String,
      enum: {
        values: ['Inscription', 'Scolarité', 'Autre'],
        message: 'Le type de paiement est invalide.',
      },
      required: [true, 'Le type de paiement est obligatoire.'],
      trim: true,
    },

    modePaiement: {
      type: String,
      enum: {
        values: ['Espèces', 'Wave', 'Orange Money', 'Virement', 'Chèque'],
        message: 'Le mode de paiement est invalide.',
      },
      required: [true, 'Le mode de paiement est obligatoire.'],
      trim: true,
    },

    datePaiement: {
      type: Date,
      required: true,
      default: Date.now,
    },

    reference: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'La référence ne doit pas dépasser 100 caractères.'],
    },

    statut: {
      type: String,
      enum: {
        values: ['Payé', 'Annulé'],
        message: 'Le statut du paiement est invalide.',
      },
      default: 'Payé',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

// Optimiser la recherche des paiements d'un étudiant
paiementSchema.index({ etudiant: 1, datePaiement: -1 })

// Optimiser les recherches par statut et par date
paiementSchema.index({ statut: 1, datePaiement: -1 })

module.exports = mongoose.model('Paiement', paiementSchema)