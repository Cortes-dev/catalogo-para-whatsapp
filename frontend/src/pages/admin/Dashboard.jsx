import { useState, useEffect } from 'react'
import { getProducts } from '../../api/products'
import { getCategories } from '../../api/categories'
import api from '../../api/axios'

export default function Dashboard() {
    const [stats, setStats] = useState({
        products: 0,
        categories: 0,
        sales: 0,
        lowStock: 0,
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchStats()
    }, [])

    const fetchStats = async () => {
        try {
            const [products, categories, sales] = await Promise.all([
                getProducts(),
                getCategories(),
                api.get('/sales'),
            ])

            const allProducts = products.data.data
            const lowStock = allProducts.filter(p => p.stock <= 3).length

            setStats({
                products: allProducts.length,
                categories: categories.data.data.length,
                sales: sales.data.data.length,
                lowStock,
            })
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const cards = [
        { label: 'Productos activos', value: stats.products,    icon: '📦', color: 'bg-blue-500' },
        { label: 'Categorías',        value: stats.categories,  icon: '🗂️', color: 'bg-purple-500' },
        { label: 'Ventas totales',    value: stats.sales,       icon: '🛒', color: 'bg-green-500' },
        { label: 'Stock bajo',        value: stats.lowStock,    icon: '⚠️', color: 'bg-red-500' },
    ]

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-500" />
            </div>
        )
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card) => (
                    <div key={card.label} className="bg-white rounded-xl shadow-sm p-6">
                        <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center text-2xl mb-4`}>
                            {card.icon}
                        </div>
                        <p className="text-gray-400 text-sm">{card.label}</p>
                        <p className="text-3xl font-bold text-gray-800 mt-1">
                            {loading ? '...' : card.value}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    )
}