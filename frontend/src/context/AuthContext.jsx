import { createContext, useState, useEffect } from 'react'
import { getUser } from '../api/auth'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Al cargar la app verifica si hay sesión guardada
        const savedUser = getUser()
        if (savedUser) setUser(savedUser)
        setLoading(false)
    }, [])

    const handleLogin = (userData) => {
        setUser(userData.user)
    }

    const handleLogout = () => {
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, handleLogin, handleLogout }}>
            {!loading && children}
        </AuthContext.Provider>
    )
}