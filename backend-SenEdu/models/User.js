
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },

    prenom: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    telephone: {
      type: String,
      trim: true,
      default: '',
    },

    motDePasse: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      required: true,
      enum: [
        'Administrateur',
        'Responsable pédagogique',
        'Comptable',
        'Agent administratif',
        'Secrétaire',
        'Enseignant',
        'Autres personnels',
      ],
    },

    fonction: {
      type: String,
      default: '',
      trim: true,
    },

    actif: {
      type: Boolean,
      default: true,
    },

    preferencesNotifications: {
      inscriptions: {
        type: Boolean,
        default: true,
      },

      paiements: {
        type: Boolean,
        default: true,
      },

      presences: {
        type: Boolean,
        default: true,
      },

      notes: {
        type: Boolean,
        default: true,
      },

      systeme: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
)

// Chiffrer le mot de passe avant l'enregistrement
userSchema.pre('save', async function () {
  if (!this.isModified('motDePasse')) {
    return
  }

  const salt = await bcrypt.genSalt(10)
  this.motDePasse = await bcrypt.hash(this.motDePasse, salt)
})

// Comparer le mot de passe saisi avec celui enregistré
userSchema.methods.comparerMotDePasse = async function (motDePasseSaisi) {
  return bcrypt.compare(motDePasseSaisi, this.motDePasse)
}

module.exports = mongoose.model('User', userSchema)
