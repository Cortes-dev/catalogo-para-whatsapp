import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <header className="app-navbar">
      <div className="app-navbar__brand">
        <span className="brand-icon">⚡</span>
        <span className="brand-text">Catalogo WhatsApp</span>
      </div>
      <nav className="app-navbar__links">
        <Link to="/" className="nav-link">Catálogo</Link>
        <Link to="/login" className="nav-link nav-link--primary">Admin</Link>
      </nav>
    </header>
  )
}
