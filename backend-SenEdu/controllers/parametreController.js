const mongoose = require('mongoose')

// Obtenir les informations techniques de SenEdu
exports.obtenirParametres = (req, res) => {
  res.status(200).json({
    message: 'Paramètres récupérés avec succès.',
    parametres: {
      nomApplication: 'SenEdu',
      version: '1.0.0',
      devise: 'FCFA',
      fuseauHoraire: 'Africa/Dakar',
      baseDeDonnees: mongoose.connection.readyState === 1 ? 'Connectée' : 'Déconnectée',
    },
  })
}