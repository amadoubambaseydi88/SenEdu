import { useEffect, useState } from 'react'
import {
  Users,
  GraduationCap,
  CreditCard,
  CalendarCheck,
  BookOpen,
  TrendingUp,
  Clock,
  Award,
} from 'lucide-react'

import api from '../../services/api'

const obtenirUtilisateur = () => {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || 'null')
  } catch {
    return null
  }
}

const formaterNombre = (valeur) =>
  new Intl.NumberFormat('fr-FR').format(valeur || 0)

const formaterMontant = (valeur) =>
  `${formaterNombre(valeur)} FCFA`

export default function Dashboard() {
  const role = obtenirUtilisateur()?.role

  const rolesAutorises = [
    'Administrateur',
    'Responsable pédagogique',
    'Comptable',
  ]

  const peutConsulterRapport = rolesAutorises.includes(role)

  const [rapport, setRapport] = useState(null)
  const [loading, setLoading] = useState(peutConsulterRapport)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!peutConsulterRapport) return

    let actif = true

    api.get('/rapports')
      .then((response) => {
        if (!actif) return

        const donnees = response.data?.rapport

        if (!donnees) {
          throw new Error('Les statistiques reçues sont invalides.')
        }

        setRapport(donnees)
        setError('')
      })
      .catch((err) => {
        if (!actif) return

        setError(
          err.response?.data?.message ||
          err.message ||
          'Impossible de récupérer les statistiques.'
        )
      })
      .finally(() => {
        if (actif) setLoading(false)
      })

    return () => {
      actif = false
    }
  }, [peutConsulterRapport])

  const statistics = rapport
    ? [
        {
          title: 'Étudiants inscrits',
          value: formaterNombre(rapport.totalEtudiants),
          detail: 'Effectif total',
          icon: Users,
          color: 'bg-blue-100 text-blue-700',
        },
        {
          title: 'Étudiants actifs',
          value: formaterNombre(rapport.etudiantsActifs),
          detail: 'Étudiants actuellement actifs',
          icon: TrendingUp,
          color: 'bg-orange-100 text-orange-600',
        },
        {
          title: 'Formations',
          value: formaterNombre(rapport.totalFormations),
          detail: 'Formations enregistrées',
          icon: GraduationCap,
          color: 'bg-purple-100 text-purple-700',
        },
        {
          title: 'Montant des paiements',
          value: formaterMontant(rapport.totalPaiements),
          detail: 'Montant total enregistré',
          icon: CreditCard,
          color: 'bg-green-100 text-green-700',
        },
        {
          title: 'Présences',
          value: formaterNombre(rapport.totalPresences),
          detail: 'Présences enregistrées',
          icon: CalendarCheck,
          color: 'bg-cyan-100 text-cyan-700',
        },
        {
          title: 'Notes',
          value: formaterNombre(rapport.totalNotes),
          detail: 'Notes enregistrées',
          icon: Award,
          color: 'bg-pink-100 text-pink-700',
        },
      ]
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#102D4F]">
          Tableau de bord
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Vue d'ensemble de votre établissement.
        </p>
      </div>

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          Chargement des statistiques...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {!peutConsulterRapport && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-800">
          Bienvenue dans votre espace de travail SenEdu.
          Retrouvez les fonctionnalités autorisées selon votre rôle
          dans le menu de navigation.
        </div>
      )}

      {rapport && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {statistics.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <div className={`shrink-0 rounded-lg p-3 ${item.color}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <h2 className="mt-5 wrap-break-word text-2xl font-bold text-[#102D4F]">
                  {item.value}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  {item.detail}
                </p>
              </div>
            )
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <h2 className="text-lg font-semibold text-[#102D4F]">
            Bienvenue dans SenEdu
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Votre plateforme de gestion des inscriptions et de suivi
            des étudiants. Centralisez les informations et facilitez
            le pilotage quotidien de votre établissement.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-[#102D4F]">
            Accès rapide
          </h2>

          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Users size={19} className="text-blue-600" />
              Gestion des étudiants
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-600">
              <CalendarCheck size={19} className="text-orange-500" />
              Suivi des présences
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-600">
              <BookOpen size={19} className="text-purple-600" />
              Gestion des formations
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-600">
              <TrendingUp size={19} className="text-green-600" />
              Suivi des activités
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <Clock size={21} className="text-[#F39A32]" />

          <h2 className="font-semibold text-[#102D4F]">
            Activités récentes
          </h2>
        </div>

        <p className="mt-4 text-sm text-slate-500">
          Les activités récentes seront disponibles dans une prochaine mise à jour.
        </p>
      </div>

      <p className="text-xs text-slate-400">
        Les statistiques présentées proviennent des données enregistrées dans SenEdu.
      </p>
    </div>
  )
}