const Student = require('../models/Student')
const Paiement = require('../models/Paiement')
const Presence = require('../models/Presence')
const Note = require('../models/Note')
const Formation = require('../models/Formation')

// Obtenir les statistiques générales
exports.obtenirRapportGeneral = (req, res) => {
  Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ statut: 'Actif' }),
    Formation.countDocuments(),
    Paiement.aggregate([
      { $group: { _id: null, total: { $sum: '$montant' } } },
    ]),
    Presence.countDocuments(),
    Note.countDocuments(),
  ])
    .then(([totalEtudiants, etudiantsActifs, totalFormations, paiements, totalPresences, totalNotes]) => {
      res.status(200).json({
        message: 'Rapport général récupéré avec succès.',
        rapport: {
          totalEtudiants,
          etudiantsActifs,
          totalFormations,
          totalPaiements: paiements[0]?.total || 0,
          totalPresences,
          totalNotes,
        },
      })
    })
    .catch((error) => {
      res.status(500).json({
        message: 'Erreur lors de la génération du rapport.',
        erreur: error.message,
      })
    })
}