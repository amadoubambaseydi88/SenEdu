
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const connectDB = require('./config/db')

const authRoutes = require('./routes/authRoutes')
const personnelRoutes = require('./routes/personnelRoutes')
const studentRoutes = require('./routes/studentRoutes')
const formationRoutes = require('./routes/formationRoutes')
const classeRoutes = require('./routes/classeRoutes')
const paiementRoutes = require('./routes/paiementRoutes')
const presenceRoutes = require('./routes/presenceRoutes')
const noteRoutes = require('./routes/noteRoutes')
const documentRoutes = require('./routes/documentRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const rapportRoutes = require('./routes/rapportRoutes')
const parametreRoutes = require('./routes/parametreRoutes')
const inscriptionRoutes = require('./routes/inscriptionRoutes')

const app = express()

// Middlewares
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Route principale
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Bienvenue sur l’API SenEdu !',
    status: 'success',
  })
})

// Routes API
app.use('/api/auth', authRoutes)
app.use('/api/personnel', personnelRoutes)
app.use('/api/etudiants', studentRoutes)
app.use('/api/formations', formationRoutes)
app.use('/api/classes', classeRoutes)
app.use('/api/paiements', paiementRoutes)
app.use('/api/presences', presenceRoutes)
app.use('/api/notes', noteRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/rapports', rapportRoutes)
app.use('/api/parametres', parametreRoutes)
app.use('/api/inscriptions', inscriptionRoutes)

// Gestion des routes inexistantes
app.use((req, res) => {
  res.status(404).json({
    message: 'Route introuvable.',
  })
})

// Gestion globale des erreurs
app.use((err, req, res, next) => {
  console.error('Erreur serveur :', err.message)

  res.status(err.status || 500).json({
    message:
      process.env.NODE_ENV === 'production'
        ? 'Une erreur interne est survenue.'
        : err.message,
  })
})

// Port du serveur
const PORT = process.env.PORT || 5000

// Connexion MongoDB puis démarrage du serveur
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Serveur SenEdu démarré sur le port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error(
      'Impossible de démarrer le serveur :',
      error.message
    )
    process.exit(1)
  })
