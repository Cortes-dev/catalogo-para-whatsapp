import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import api from '../../api/axios'

const statusLabel = {
    pending:   { label: 'Pendiente',  color: 'bg-yellow-100 text-yellow-700' },
    completed: { label: 'Completada', color: 'bg-green-100 text-green-700' },
    cancelled: { label: 'Cancelada',  color: 'bg-red-100 text-red-700' },
}

export default function Sales() {
    const [sales, setSales] = useState([])
    const [loading, setLoading] = useState(true)
    const [selected, setSelected] = useState(null)

    useEffect(() => { fetchSales() }, [])

    const fetchSales = async () => {
        try {
            const { data } = await api.get('/sales')
            setSales(data.data)
        } catch {
            toast.error('Error al cargar ventas')
        } finally {
            setLoading(false)
        }
    }

    const handleStatus = async (sale, status) => {
        try {
            await api.put(`/sales/${sale.id}`, { status })
            toast.success('Venta actualizada')
            fetchSales()
            setSelected(null)
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error al actualizar')
        }
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Ventas</h2>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500" />
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                            <tr>
                                <th className="px-6 py-3 text-left">#</th>
                                <th className="px-6 py-3 text-left">Cliente</th>
                                <th className="px-6 py-3 text-left">Teléfono</th>
                                <th className="px-6 py-3 text-left">Total</th>
                                <th className="px-6 py-3 text-left">Status</th>
                                <th className="px-6 py-3 text-left">Fecha</th>
                                <th className="px-6 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {sales.map((sale) => {
                                const s = statusLabel[sale.status]
                                return (
                                    <tr key={sale.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-gray-400">#{sale.id}</td>
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {sale.customer?.name || '—'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-400">
                                            {sale.customer?.phone}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            ${Number(sale.total_price).toLocaleString('es-MX')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.color}`}>
                                                {s.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-400">
                                            {new Date(sale.created_at).toLocaleDateString('es-MX')}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => setSelected(sale)}
                                                className="text-blue-500 hover:text-blue-700 font-medium"
                                            >
                                                Ver detalle
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal detalle */}
            {selected && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-800">
                                Venta #{selected.id}
                            </h3>
                            <button
                                onClick={() => setSelected(null)}
                                className="text-gray-400 hover:text-gray-600 text-xl"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Info cliente */}
                        <div className="bg-gray-50 rounded-lg p-4 mb-4 text-sm">
                            <p className="text-gray-500">Cliente</p>
                            <p className="font-medium text-gray-800">{selected.customer?.name || '—'}</p>
                            <p className="text-gray-400">{selected.customer?.phone}</p>
                            {selected.notes && (
                                <p className="mt-2 text-gray-500 italic">"{selected.notes}"</p>
                            )}
                        </div>

                        {/* Items */}
                        <div className="space-y-2 mb-4">
                            {selected.items?.map((item) => (
                                <div key={item.id} className="flex justify-between text-sm">
                                    <span className="text-gray-700">
                                        {item.product?.name} × {item.quantity}
                                    </span>
                                    <span className="font-medium text-gray-800">
                                        ${Number(item.unit_price * item.quantity).toLocaleString('es-MX')}
                                    </span>
                                </div>
                            ))}
                            <div className="border-t pt-2 flex justify-between font-bold text-gray-800">
                                <span>Total</span>
                                <span>${Number(selected.total_price).toLocaleString('es-MX')}</span>
                            </div>
                        </div>

                        {/* Cambiar status */}
                        {selected.status !== 'cancelled' && (
                            <div className="flex gap-3 justify-end">
                                {selected.status === 'pending' && (
                                    <button
                                        onClick={() => handleStatus(selected, 'completed')}
                                        className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg font-medium transition"
                                    >
                                        ✓ Completar
                                    </button>
                                )}
                                <button
                                    onClick={() => handleStatus(selected, 'cancelled')}
                                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg font-medium transition"
                                >
                                    ✕ Cancelar
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}