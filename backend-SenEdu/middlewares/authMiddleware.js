const jwt = require('jsonwebtoken')

// Vérifier le token et protéger les routes
const protegerRoute = (req, res, next) => {
  const authorization = req.headers.authorization

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Accès refusé. Authentification requise.',
    })
  }

  const token = authorization.split(' ')[1]

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET est absent du fichier .env')

    return res.status(500).json({
      message: 'Erreur de configuration du serveur.',
    })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (!decoded.id || !decoded.role) {
      return res.status(401).json({
        message: 'Token invalide.',
      })
    }

    req.utilisateur = {
      id: decoded.id,
      role: decoded.role,
    }

    next()
  } catch (error) {
    return res.status(401).json({
      message: 'Token invalide ou expiré.',
    })
  }
}

// Vérifier les rôles autorisés
const autoriserRoles = (...rolesAutorises) => {
  return (req, res, next) => {
    if (!req.utilisateur || !req.utilisateur.role) {
      return res.status(401).json({
        message: 'Authentification requise.',
      })
    }

    if (!rolesAutorises.includes(req.utilisateur.role)) {
      return res.status(403).json({
        message: 'Accès interdit. Vous n’avez pas les autorisations nécessaires.',
      })
    }

    next()
  }
}

// Compatibilité avec les deux formes d'importation
module.exports = protegerRoute
module.exports.protegerRoute = protegerRoute
module.exports.autoriserRoles = autoriserRoles