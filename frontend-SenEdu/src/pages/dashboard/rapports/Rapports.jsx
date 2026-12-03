
import { useCallback, useEffect, useState } from 'react'
import {
  FileBarChart,
  Users,
  GraduationCap,
  CreditCard,
  ClipboardList,
  Download,
  UserCheck,
  RefreshCw,
  BookOpen,
  AlertCircle,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import api from '../../../services/api'

const COLORS = ['#102D4F', '#F39A32']

const obtenirNombre = (valeur) => {
  const nombre = Number(valeur)
  return Number.isFinite(nombre) ? nombre : 0
}

const formatFCFA = (value) =>
  `${new Intl.NumberFormat('fr-FR').format(obtenirNombre(value))} FCFA`

export default function Rapports() {
  const [rapport, setRapport] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  const chargerRapport = useCallback(() => {
    setChargement(true)
    setErreur('')

    api
      .get('/rapports')
      .then((response) => {
        const donnees = response.data?.rapport

        if (!donnees || typeof donnees !== 'object') {
          throw new Error('Les données du rapport sont indisponibles.')
        }

        setRapport(donnees)
      })
      .catch((error) => {
        setErreur(
          error.response?.data?.message ||
            error.message ||
            'Impossible de récupérer les statistiques.'
        )
        setRapport(null)
      })
      .finally(() => {
        setChargement(false)
      })
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      chargerRapport()
    }, 0)

    return () => clearTimeout(timer)
  }, [chargerRapport])

  const totalEtudiants = obtenirNombre(rapport?.totalEtudiants)
  const etudiantsActifs = obtenirNombre(rapport?.etudiantsActifs)
  const totalFormations = obtenirNombre(rapport?.totalFormations)
  const totalPaiements = obtenirNombre(rapport?.totalPaiements)
  const totalPresences = obtenirNombre(rapport?.totalPresences)
  const totalNotes = obtenirNombre(rapport?.totalNotes)

  const statistiques = rapport
    ? [
        {
          label: 'Étudiants inscrits',
          value: totalEtudiants,
          icon: Users,
          couleur: 'bg-blue-50 text-[#102D4F]',
        },
        {
          label: 'Étudiants actifs',
          value: etudiantsActifs,
          icon: UserCheck,
          couleur: 'bg-emerald-50 text-emerald-600',
        },
        {
          label: 'Formations',
          value: totalFormations,
          icon: GraduationCap,
          couleur: 'bg-orange-50 text-orange-600',
        },
        {
          label: 'Total des paiements',
          value: formatFCFA(totalPaiements),
          icon: CreditCard,
          couleur: 'bg-purple-50 text-purple-600',
        },
      ]
    : []

  const donneesEtudiants = [
    {
      name: 'Actifs',
      value: etudiantsActifs,
    },
    {
      name: 'Autres statuts',
      value: Math.max(0, totalEtudiants - etudiantsActifs),
    },
  ]

  const donneesActivites = [
    {
      nom: 'Étudiants',
      total: totalEtudiants,
    },
    {
      nom: 'Formations',
      total: totalFormations,
    },
    {
      nom: 'Présences',
      total: totalPresences,
    },
    {
      nom: 'Notes',
      total: totalNotes,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#102D4F]">
            Rapports et statistiques
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Consultez les statistiques réelles de votre établissement.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={chargerRapport}
            disabled={chargement}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#102D4F] hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={chargement ? 'animate-spin' : ''}
            />
            Actualiser
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#102D4F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1b426d]"
          >
            <Download size={18} />
            Imprimer le rapport
          </button>
        </div>
      </div>

      {erreur && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Erreur de chargement</p>
            <p className="mt-1">{erreur}</p>
          </div>
        </div>
      )}

      {chargement ? (
        <div className="flex min-h-64 items-center justify-center rounded-xl border border-slate-100 bg-white">
          <div className="text-center">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-[#F39A32]"
            />
            <p className="mt-3 text-sm text-slate-500">
              Chargement des statistiques...
            </p>
          </div>
        </div>
      ) : rapport ? (
        <>
          <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <FileBarChart size={22} className="text-[#102D4F]" />
              <div>
                <p className="font-semibold text-[#102D4F]">
                  Rapport général
                </p>
                <p className="text-xs text-slate-500">
                  Statistiques récupérées depuis la base de données SenEdu
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statistiques.map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <div className={`rounded-lg p-2 ${item.couleur}`}>
                      <Icon size={20} />
                    </div>
                  </div>

                  <p className="mt-3 text-2xl font-bold text-[#102D4F]">
                    {item.value ?? 0}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-6">
                <h3 className="font-semibold text-[#102D4F]">
                  Situation des étudiants
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Répartition entre étudiants actifs et autres statuts
                </p>
              </div>

              {totalEtudiants > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donneesEtudiants}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        label
                      >
                        {donneesEtudiants.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-72 items-center justify-center text-sm text-slate-400">
                  Aucun étudiant enregistré.
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-6">
                <h3 className="font-semibold text-[#102D4F]">
                  Activités de l'établissement
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Nombre d'étudiants, formations, présences et notes
                </p>
              </div>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={donneesActivites}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="nom" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="total"
                      name="Nombre"
                      fill="#102D4F"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
                <UserCheck size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">
                  Total des présences
                </p>
                <p className="text-xl font-bold text-[#102D4F]">
                  {totalPresences}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="rounded-lg bg-blue-50 p-3 text-[#102D4F]">
                <ClipboardList size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total des notes</p>
                <p className="text-xl font-bold text-[#102D4F]">
                  {totalNotes}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
                <BookOpen size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">
                  Formations disponibles
                </p>
                <p className="text-xl font-bold text-[#102D4F]">
                  {totalFormations}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-orange-100 bg-orange-50 p-4 text-sm text-orange-800">
            <FileBarChart size={20} className="mt-0.5 shrink-0" />
            <p>
              Ces statistiques sont calculées à partir des données
              enregistrées dans SenEdu. Les évolutions mensuelles et les
              taux de présence ou de réussite ne sont pas encore disponibles
              dans le rapport général.
            </p>
          </div>
        </>
      ) : (
        !erreur && (
          <div className="rounded-xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500">
            Aucun rapport disponible.
          </div>
        )
      )}
    </div>
  )
}
