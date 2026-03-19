import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/layouts/PrivateRoute'
import AdminLayout from './components/layouts/AdminLayout'

// Páginas públicas
import Catalog from './pages/public/Catalog'
import ProductDetail from './pages/public/ProductDetail'

// Páginas admin
import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import Products from './pages/admin/Products'
import Categories from './pages/admin/Categories'
import Sales from './pages/admin/Sales'
import Stock from './pages/admin/Stock'

export default function App() {
    return (
        <AuthProvider>
            <Toaster richColors position="top-right" /> {/* ← notificaciones globales */}
            <BrowserRouter>
                <Routes>
                    {/* Rutas públicas */}
                    <Route path="/" element={<Catalog />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/login" element={<Login />} />

                    {/* Rutas protegidas */}
                    <Route path="/admin" element={
                        <PrivateRoute>
                            <AdminLayout><Dashboard /></AdminLayout>
                        </PrivateRoute>
                    }/>
                    <Route path="/admin/products" element={
                        <PrivateRoute>
                            <AdminLayout><Products /></AdminLayout>
                        </PrivateRoute>
                    }/>
                    <Route path="/admin/categories" element={
                        <PrivateRoute>
                            <AdminLayout><Categories /></AdminLayout>
                        </PrivateRoute>
                    }/>
                    <Route path="/admin/sales" element={
                        <PrivateRoute>
                            <AdminLayout><Sales /></AdminLayout>
                        </PrivateRoute>
                    }/>
                    <Route path="/admin/stock" element={
                        <PrivateRoute>
                            <AdminLayout><Stock /></AdminLayout>
                        </PrivateRoute>
                    }/>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}