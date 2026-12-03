import { NavLink, Outlet } from 'react-router-dom'
import './Layout.css'

function Layout() {
  return (
    <div className="layout">
      <header className="layout__header">
        <div className="layout__header-inner">
          <span className="layout__title">Опитування про домашніх тварин</span>
          <nav className="layout__nav" aria-label="Основна навігація">
            <NavLink to="/" end className="layout__link">
              Опитування
            </NavLink>
            <NavLink to="/results" className="layout__link">
              Результати
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="layout__main">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
