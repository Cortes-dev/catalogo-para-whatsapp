import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { logout } from '../../api/auth'
import { toast } from 'sonner'

const links = [
    { to: '/admin',            label: 'Dashboard',   icon: '📊' },
    { to: '/admin/products',   label: 'Productos',   icon: '📦' },
    { to: '/admin/categories', label: 'Categorías',  icon: '🗂️' },
    { to: '/admin/sales',      label: 'Ventas',      icon: '🛒' },
    { to: '/admin/stock',      label: 'Stock',       icon: '📋' },
]

export default function Sidebar() {
    const { handleLogout } = useAuth()
    const navigate = useNavigate()

    const handleLogoutClick = async () => {
        try {
            await logout()
            handleLogout()
            navigate('/login')
        } catch {
            toast.error('Error al cerrar sesión')
        }
    }

    return (
        <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col">
            {/* Logo */}
            <div className="px-6 py-6 border-b border-gray-700">
                <h1 className="text-xl font-bold">🛍️ Mi Tienda</h1>
                <p className="text-gray-400 text-xs mt-1">Panel de administración</p>
            </div>

            {/* Links */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end={link.to === '/admin'}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition
                            ${isActive
                                ? 'bg-green-600 text-white font-medium'
                                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`
                        }
                    >
                        <span>{link.icon}</span>
                        {link.label}
                    </NavLink>
                ))}
            </nav>

            {/* Logout */}
            <div className="px-3 py-4 border-t border-gray-700">
                <button
                    onClick={handleLogoutClick}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition"
                >
                    <span>🚪</span> Cerrar sesión
                </button>
            </div>
        </aside>
    )
}