import { NavLink, Link } from 'react-router-dom'

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <img
            src="/logo-pawpet.png"
            alt="PawPet"
            style={{
              width: '42px',
              height: '42px',
              objectFit: 'contain',
              borderRadius: '10px',
              flexShrink: 0
            }}
          />
          PawPet
        </Link>
        <div className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-dot"></span>Inicio
          </NavLink>
          <NavLink to="/registrar" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-dot"></span>Registrar
          </NavLink>
          <NavLink to="/mismascotas" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-dot"></span>Mis Mascotas
          </NavLink>
          <NavLink to="/perdidas" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-dot"></span>Perdidas
          </NavLink>
          <NavLink to="/mapa" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-dot"></span>Mapa
          </NavLink>
          <NavLink to="/escanear" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-dot"></span>Escanear
          </NavLink>
        </div>
        <div className="navbar-user">
          {user ? (
            <>
              <span className="user-email">{user.email}</span>
              <button onClick={onLogout} className="btn btn-glass btn-sm">Salir</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Entrar</Link>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar