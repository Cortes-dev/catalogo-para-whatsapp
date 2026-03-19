import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import api from '../../api/axios'
import { getProducts } from '../../api/products'

const typeLabel = {
    local_sale: { label: 'Venta local', color: 'bg-blue-100 text-blue-700' },
    web_sale:   { label: 'Venta web',   color: 'bg-purple-100 text-purple-700' },
    adjustment: { label: 'Ajuste',      color: 'bg-yellow-100 text-yellow-700' },
    restock:    { label: 'Reabasto',    color: 'bg-green-100 text-green-700' },
}

export default function Stock() {
    const [movements, setMovements] = useState([])
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [modal, setModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState({
        product_id: '', quantity: '', type: 'restock', notes: ''
    })

    useEffect(() => { fetchAll() }, [])

    const fetchAll = async () => {
        try {
            const [movs, prods] = await Promise.all([
                api.get('/stock-movements'),
                getProducts(),
            ])
            setMovements(movs.data.data)
            setProducts(prods.data.data)
        } catch {
            toast.error('Error al cargar movimientos')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await api.post('/stock-movements', {
                ...form,
                quantity: Number(form.quantity),
            })
            toast.success('Movimiento registrado')
            setModal(false)
            setForm({ product_id: '', quantity: '', type: 'restock', notes: '' })
            fetchAll()
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error al registrar')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Movimientos de Stock</h2>
                <button
                    onClick={() => setModal(true)}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                    + Registrar movimiento
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500" />
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                            <tr>
                                <th className="px-6 py-3 text-left">Producto</th>
                                <th className="px-6 py-3 text-left">Tipo</th>
                                <th className="px-6 py-3 text-left">Cantidad</th>
                                <th className="px-6 py-3 text-left">Notas</th>
                                <th className="px-6 py-3 text-left">Fecha</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {movements.map((mov) => {
                                const t = typeLabel[mov.type]
                                return (
                                    <tr key={mov.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {mov.product?.name}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${t.color}`}>
                                                {t.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`font-bold ${mov.quantity > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-400">
                                            {mov.notes || '—'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-400">
                                            {new Date(mov.created_at).toLocaleDateString('es-MX')}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            {modal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">
                            Registrar movimiento
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Producto</label>
                                <select
                                    value={form.product_id}
                                    onChange={(e) => setForm({ ...form, product_id: e.target.value })}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                >
                                    <option value="">Selecciona un producto</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} (stock: {p.stock})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                                <select
                                    value={form.type}
                                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                >
                                    <option value="restock">Reabasto</option>
                                    <option value="local_sale">Venta local</option>
                                    <option value="adjustment">Ajuste de inventario</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Cantidad
                                    <span className="text-gray-400 font-normal ml-1">
                                        (negativo para salidas)
                                    </span>
                                </label>
                                <input
                                    type="number"
                                    value={form.quantity}
                                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                                    required
                                    placeholder="Ej: 10 o -5"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
                                <input
                                    type="text"
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    placeholder="Opcional..."
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                />
                            </div>

                            <div className="flex gap-3 justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModal(false)}
                                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg font-medium transition disabled:opacity-50"
                                >
                                    {saving ? 'Guardando...' : 'Registrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}