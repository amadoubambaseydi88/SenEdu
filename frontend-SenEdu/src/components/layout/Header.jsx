
import { useState } from 'react'
import {
  Menu,
  Bell,
  Search,
  LogOut,
  ChevronDown,
  User,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const obtenirUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

export default function Header({ onMenuClick }) {
  const navigate = useNavigate()

  const [recherche, setRecherche] = useState('')
  const [menuProfilOuvert, setMenuProfilOuvert] = useState(false)

  const utilisateur = obtenirUtilisateur()

  const nomComplet = [utilisateur?.prenom, utilisateur?.nom]
    .filter(Boolean)
    .join(' ')

  const initiale = (
    utilisateur?.prenom?.charAt(0) ||
    utilisateur?.nom?.charAt(0) ||
    'U'
  ).toUpperCase()

  const rechercher = (event) => {
    event.preventDefault()

    if (recherche.trim()) {
      navigate(
        `/etudiants?recherche=${encodeURIComponent(recherche.trim())}`
      )
    }
  }

  const deconnecter = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('utilisateur')

    setMenuProfilOuvert(false)
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
        >
          <Menu size={22} />
        </button>

        <h1 className="truncate text-base font-semibold text-[#102D4F] sm:text-lg">
          Espace d'administration
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <form onSubmit={rechercher} className="hidden sm:block">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={18} className="text-slate-500" />
            <input
              type="search"
              value={recherche}
              onChange={(event) => setRecherche(event.target.value)}
              placeholder="Rechercher un étudiant..."
              aria-label="Rechercher un étudiant"
              className="w-36 bg-transparent text-sm outline-none lg:w-48"
            />
          </div>
        </form>

        <button
          type="button"
          onClick={() => navigate('/notifications')}
          aria-label="Consulter les notifications"
          title="Notifications"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
        >
          <Bell size={20} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuProfilOuvert((ouvert) => !ouvert)}
            aria-expanded={menuProfilOuvert}
            aria-label="Ouvrir le menu du profil"
            className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-100"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#102D4F] text-sm font-semibold text-white sm:h-10 sm:w-10">
              {initiale}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-slate-700">
                {nomComplet || 'Utilisateur'}
              </p>
              <p className="text-xs text-slate-500">
                {utilisateur?.role || 'Personnel'}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden text-slate-500 transition sm:block ${
                menuProfilOuvert ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuProfilOuvert && (
            <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-lg">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {nomComplet || 'Utilisateur'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {utilisateur?.role || 'Personnel'}
                </p>
              </div>

              <div className="p-2">
                <button
                  type="button"
                  onClick={() => setMenuProfilOuvert(false)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100"
                >
                  <User size={17} />
                  Mon profil
                </button>

                <button
                  type="button"
                  onClick={deconnecter}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
