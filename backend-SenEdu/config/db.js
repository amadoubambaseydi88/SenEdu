
const mongoose = require('mongoose')

const connectDB = () => {
  if (!process.env.MONGO_URI) {
    return Promise.reject(
      new Error('La variable MONGO_URI est absente du fichier .env')
    )
  }

  return mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log('MongoDB connecté avec succès')
    })
    .catch((error) => {
      console.error(
        'Erreur de connexion MongoDB :',
        error.message
      )

      throw error
    })
}

module.exports = connectDB
