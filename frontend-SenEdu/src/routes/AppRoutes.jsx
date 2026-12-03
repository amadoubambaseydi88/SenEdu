
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'

import MainLayout from '../components/layout/MainLayout'
import Login from '../pages/login/Login'

import Dashboard from '../pages/dashboard/Dashboard'
import Inscriptions from '../pages/inscriptions/Inscriptions.jsx'
import Etudiants from '../pages/dashboard/etudiants/Etudiants.jsx'
import Formations from '../pages/dashboard/formations/Formations.jsx'
import Classes from '../pages/dashboard/classes/Classes.jsx'
import Paiements from '../pages/dashboard/paiements/Paiements.jsx'
import Presences from '../pages/dashboard/presences/Presences.jsx'
import Notes from '../pages/dashboard/notes/Notes.jsx'
import Personnel from '../pages/dashboard/personnel/Personnel.jsx'
import Documents from '../pages/dashboard/documents/Documents.jsx'
import Rapports from '../pages/dashboard/rapports/Rapports.jsx'
import Notifications from '../pages/dashboard/notifications/Notifications.jsx'
import Parametres from '../pages/dashboard/parametres/Parametres.jsx'

const obtenirUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || 'null')
  } catch {
    return null
  }
}

const estConnecte = () =>
  Boolean(localStorage.getItem('token')) && Boolean(obtenirUtilisateur()?.role)

function ProtectedRoute() {
  return estConnecte()
    ? <Outlet />
    : <Navigate to="/login" replace />
}

function PublicRoute() {
  return estConnecte()
    ? <Navigate to="/dashboard" replace />
    : <Login />
}

function RoleRoute({ roles }) {
  const utilisateur = obtenirUtilisateur()

  return roles.includes(utilisateur?.role)
    ? <Outlet />
    : <Navigate to="/dashboard" replace />
}

const roles = {
  tous: [
    'Administrateur',
    'Responsable pédagogique',
    'Comptable',
    'Agent administratif',
    'Secrétaire',
    'Enseignant',
    'Autres personnels',
  ],
  inscriptions: [
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant',
  ],
  etudiants: [
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant',
  ],
  formations: [
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant',
  ],
  classes: [
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant',
  ],
  paiements: [
    'Administrateur',
    'Responsable pédagogique',
    'Comptable',
  ],
  presences: [
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
    'Enseignant',
  ],
  notes: [
    'Administrateur',
    'Responsable pédagogique',
    'Enseignant',
  ],
  personnel: ['Administrateur'],
  documents: [
    'Administrateur',
    'Responsable pédagogique',
    'Agent administratif',
    'Secrétaire',
  ],
  rapports: [
    'Administrateur',
    'Responsable pédagogique',
    'Comptable',
  ],
  parametres: ['Administrateur'],
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicRoute />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route element={<RoleRoute roles={roles.tous} />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/notifications" element={<Notifications />} />
            </Route>

            <Route element={<RoleRoute roles={roles.inscriptions} />}>
              <Route path="/inscriptions" element={<Inscriptions />} />
            </Route>

            <Route element={<RoleRoute roles={roles.etudiants} />}>
              <Route path="/etudiants" element={<Etudiants />} />
            </Route>

            <Route element={<RoleRoute roles={roles.formations} />}>
              <Route path="/formations" element={<Formations />} />
            </Route>

            <Route element={<RoleRoute roles={roles.classes} />}>
              <Route path="/classes" element={<Classes />} />
            </Route>

            <Route element={<RoleRoute roles={roles.paiements} />}>
              <Route path="/paiements" element={<Paiements />} />
            </Route>

            <Route element={<RoleRoute roles={roles.presences} />}>
              <Route path="/presences" element={<Presences />} />
            </Route>

            <Route element={<RoleRoute roles={roles.notes} />}>
              <Route path="/notes" element={<Notes />} />
            </Route>

            <Route element={<RoleRoute roles={roles.personnel} />}>
              <Route path="/personnel" element={<Personnel />} />
              <Route path="/parametres" element={<Parametres />} />
            </Route>

            <Route element={<RoleRoute roles={roles.documents} />}>
              <Route path="/documents" element={<Documents />} />
            </Route>

            <Route element={<RoleRoute roles={roles.rapports} />}>
              <Route path="/rapports" element={<Rapports />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
