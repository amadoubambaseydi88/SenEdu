
import seneduLogo from '../../assets/images/senedu-logo.png'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white px-4 py-5 sm:px-6">
      <div className="flex flex-col items-center justify-between gap-3 text-center md:flex-row md:gap-4 md:text-left">

        <img
          src={seneduLogo}
          alt="Logo SenEdu"
          className="h-10 w-auto max-w-36 object-contain"
        />

        <p className="text-xs text-slate-500">
          Ensemble pour une éducation de qualité au Sénégal.
        </p>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} SenEdu. Tous droits réservés.
        </p>

      </div>
    </footer>
  )
}
