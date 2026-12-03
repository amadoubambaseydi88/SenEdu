import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogIn, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import api from '../../services/api'
import logo from '../../assets/images/senedu-logo.png'

export default function Login() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    motDePasse: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e) {
    const { name, value } = e.target

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (loading) return

    setError('')
    setLoading(true)

    // Supprimer toute ancienne session
    localStorage.removeItem('token')
    localStorage.removeItem('utilisateur')

    api.post('/auth/connexion', {
      email: form.email.trim(),
      motDePasse: form.motDePasse,
    })
      .then((response) => {
        const { token, utilisateur } = response.data

        if (!token || !utilisateur?.role) {
          throw new Error(
            'Les informations de connexion retournées par le serveur sont incomplètes.'
          )
        }

        // Enregistrer la nouvelle session
        localStorage.setItem('token', token)
        localStorage.setItem(
          'utilisateur',
          JSON.stringify(utilisateur)
        )

        navigate('/dashboard', { replace: true })
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Identifiants incorrects.'
        )
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-4 py-6 sm:py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-5 shadow-lg sm:p-8">

        <div className="mb-8 text-center">
          <img
            src={logo}
            alt="Logo SenEdu"
            className="mx-auto mb-5 h-20 w-auto object-contain"
          />

          <h1 className="text-2xl font-bold text-[#102D4F]">
            Bienvenue sur SenEdu
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Connectez-vous à votre espace de gestion.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Adresse email
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 transition focus-within:border-[#F39A32] focus-within:ring-2 focus-within:ring-orange-100">
              <Mail size={19} className="shrink-0 text-slate-400" />

              <input
                id="email"
                type="email"
                name="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Votre adresse email"
                className="w-full min-w-0 py-3 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="motDePasse"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Mot de passe
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 transition focus-within:border-[#F39A32] focus-within:ring-2 focus-within:ring-orange-100">
              <Lock size={19} className="shrink-0 text-slate-400" />

              <input
                id="motDePasse"
                type={showPassword ? 'text' : 'password'}
                name="motDePasse"
                required
                autoComplete="current-password"
                value={form.motDePasse}
                onChange={handleChange}
                placeholder="Votre mot de passe"
                className="w-full min-w-0 py-3 text-sm outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={
                  showPassword
                    ? 'Masquer le mot de passe'
                    : 'Afficher le mot de passe'
                }
                aria-pressed={showPassword}
                className="shrink-0 text-slate-400 transition hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#102D4F] px-5 py-3 font-semibold text-white transition hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-[#F39A32] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn size={19} />
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </button>

        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-slate-400">
          SenEdu — Gestion des établissements privés au Sénégal
        </p>

      </div>
    </div>
  )
}