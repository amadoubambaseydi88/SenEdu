
const autoriserRoles = (...rolesAutorises) => {
  return (req, res, next) => {
    if (!req.utilisateur) {
      return res.status(401).json({
        message: 'Authentification requise.',
      })
    }

    if (
      rolesAutorises.length === 0 ||
      !rolesAutorises.includes(req.utilisateur.role)
    ) {
      return res.status(403).json({
        message: 'Accès refusé. Vous ne disposez pas des permissions nécessaires.',
      })
    }

    return next()
  }
}

module.exports = autoriserRoles
