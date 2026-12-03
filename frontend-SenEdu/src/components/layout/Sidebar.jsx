
import { NavLink } from 'react-router-dom'
import seneduLogo from '../../assets/images/senedu-logo.png'

import {
  LayoutDashboard,
  ClipboardList,
  Users,
  GraduationCap,
  School,
  CreditCard,
  CalendarCheck,
  Award,
  UserCog,
  FolderOpen,
  ChartNoAxesColumn,
  Bell,
  Settings,
} from 'lucide-react'

const navigation = [
  {
    label: 'Tableau de bord',
    path: '/dashboard',
    icon: LayoutDashboard,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Comptable',
      'Agent administratif',
      'Secrétaire',
      'Enseignant',
      'Autres personnels',
    ],
  },
  {
    label: 'Inscriptions',
    path: '/inscriptions',
    icon: ClipboardList,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Agent administratif',
      'Secrétaire',
      'Enseignant',
    ],
  },
  {
    label: 'Étudiants',
    path: '/etudiants',
    icon: Users,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Agent administratif',
      'Secrétaire',
      'Enseignant',
    ],
  },
  {
    label: 'Formations',
    path: '/formations',
    icon: GraduationCap,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Agent administratif',
      'Secrétaire',
      'Enseignant',
    ],
  },
  {
    label: 'Classes',
    path: '/classes',
    icon: School,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Agent administratif',
      'Secrétaire',
      'Enseignant',
    ],
  },
  {
    label: 'Paiements',
    path: '/paiements',
    icon: CreditCard,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Comptable',
    ],
  },
  {
    label: 'Présences',
    path: '/presences',
    icon: CalendarCheck,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Agent administratif',
      'Secrétaire',
      'Enseignant',
    ],
  },
  {
    label: 'Notes',
    path: '/notes',
    icon: Award,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Enseignant',
    ],
  },
  {
    label: 'Personnel',
    path: '/personnel',
    icon: UserCog,
    roles: ['Administrateur'],
  },
  {
    label: 'Documents',
    path: '/documents',
    icon: FolderOpen,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Agent administratif',
      'Secrétaire',
    ],
  },
  {
    label: 'Rapports',
    path: '/rapports',
    icon: ChartNoAxesColumn,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Comptable',
    ],
  },
  {
    label: 'Notifications',
    path: '/notifications',
    icon: Bell,
    roles: [
      'Administrateur',
      'Responsable pédagogique',
      'Comptable',
      'Agent administratif',
      'Secrétaire',
      'Enseignant',
      'Autres personnels',
    ],
  },
  {
    label: 'Paramètres',
    path: '/parametres',
    icon: Settings,
    roles: ['Administrateur'],
  },
]

const obtenirUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || 'null')
  } catch {
    return null
  }
}

export default function Sidebar({ isOpen, onClose }) {
  const utilisateur = obtenirUtilisateur()
  const roleUtilisateur = utilisateur?.role

  const navigationAutorisee = navigation.filter((item) =>
    item.roles.includes(roleUtilisateur)
  )

  return (
    <aside
      className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-[#102D4F] text-white transition-transform duration-300 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-20 shrink-0 items-center justify-center border-b border-white/10 bg-white px-5">
        <img
          src={seneduLogo}
          alt="Logo officiel SenEdu"
          className="h-auto max-h-14 w-full object-contain"
        />
      </div>

      <nav
        aria-label="Navigation principale"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-6"
      >
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-blue-200/60">
          Menu principal
        </p>

        {navigationAutorisee.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#F39A32] text-[#102D4F] shadow-sm'
                    : 'text-blue-50 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={19} strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="shrink-0 border-t border-white/10 px-5 py-4">
        <p className="text-xs text-blue-100/70">
          SenEdu · Gestion éducative
        </p>
        <p className="mt-1 text-xs text-blue-100/50">
          Sénégal
        </p>
      </div>
    </aside>
  )
}
