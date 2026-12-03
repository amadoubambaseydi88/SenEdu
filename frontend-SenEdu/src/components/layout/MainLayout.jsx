
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import Footer from './Footer'

export default function MainLayout() {
  const [menuOuvert, setMenuOuvert] = useState(false)

  const ouvrirMenu = () => {
    setMenuOuvert(true)
  }

  const fermerMenu = () => {
    setMenuOuvert(false)
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      {menuOuvert && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={fermerMenu}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      <Sidebar
        isOpen={menuOuvert}
        onClose={fermerMenu}
      />

      <div className="flex min-h-screen flex-col md:ml-64">
        <Header onMenuClick={ouvrirMenu} />

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  )
}
