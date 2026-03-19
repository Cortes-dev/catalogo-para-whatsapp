import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../../api/products'
import { getCategories } from '../../api/categories'

export default function Products() {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [modal, setModal] = useState(false)
    const [editing, setEditing] = useState(null)
    const [saving, setSaving] = useState(false)
    const [search, setSearch] = useState('')
    const [filterCategory, setFilterCategory] = useState('')

    const [form, setForm] = useState({
        name: '', description: '', price: '',
        stock: '', category_id: '', status: 'active', image: null,
    })

    useEffect(() => {
        fetchAll()
    }, [])

    useEffect(() => {
        fetchProducts()
    }, [search, filterCategory])

    const fetchAll = async () => {
        try {
            const [prods, cats] = await Promise.all([getProducts(), getCategories()])
            setProducts(prods.data.data)
            setCategories(cats.data.data)
        } catch {
            toast.error('Error al cargar datos')
        } finally {
            setLoading(false)
        }
    }

    const fetchProducts = async () => {
        try {
            const params = {}
            if (search) params.search = search
            if (filterCategory) params.category_id = filterCategory
            const { data } = await getProducts(params)
            setProducts(data.data)
        } catch {
            toast.error('Error al filtrar productos')
        }
    }

    const openModal = (product = null) => {
        setEditing(product)
        setForm(product ? {
            name: product.name,
            description: product.description || '',
            price: product.price,
            stock: product.stock,
            category_id: product.category_id,
            status: product.status,
            image: null,
        } : {
            name: '', description: '', price: '',
            stock: '', category_id: '', status: 'active', image: null,
        })
        setModal(true)
    }

    const closeModal = () => {
        setModal(false)
        setEditing(null)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)

        // Validaciones de frontend para evitar 422 del backend
        if (form.image) {
            if (!(form.image instanceof File)) {
                toast.error('Archivo de imagen inválido (no es un File).')
                setSaving(false)
                return
            }
            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
            if (!allowedTypes.includes(form.image.type)) {
                toast.error('Tipo de imagen no permitido. Usa JPG, PNG, WEBP o GIF.')
                setSaving(false)
                return
            }
            const maxSize = 5 * 1024 * 1024 // 5MB
            if (form.image.size > maxSize) {
                toast.error('La imagen supera el tamaño máximo de 5 MB.')
                setSaving(false)
                return
            }
        }

        const formData = new FormData()
        Object.entries(form).forEach(([key, value]) => {
            if (value !== null && value !== '') formData.append(key, value)
        })

        try {
            if (editing) {
                await updateProduct(editing.id, formData)
                toast.success('Producto actualizado')
            } else {
                await createProduct(formData)
                toast.success('Producto creado')
            }
            fetchProducts()
            closeModal()
        } catch (err) {
            console.error('Error creando/actualizando producto', err.response?.data || err)
            const serverMessage = err.response?.data?.message || err.response?.data?.error || 'Error al guardar'
            const validationErrors = err.response?.data?.errors
            if (validationErrors) {
                const details = Object.entries(validationErrors).map(([field, msgs]) => `${field}: ${msgs.join(', ')}`).join(' | ')
                toast.error(`${serverMessage}: ${details}`)
            } else {
                toast.error(serverMessage)
            }
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (product) => {
        if (!confirm(`¿Desactivar "${product.name}"?`)) return
        try {
            await deleteProduct(product.id)
            toast.success('Producto desactivado')
            fetchProducts()
        } catch {
            toast.error('Error al desactivar producto')
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Productos</h2>
                <button
                    onClick={() => openModal()}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                    + Nuevo producto
                </button>
            </div>

            {/* Filtros */}
            <div className="flex gap-3 mb-6 flex-wrap">
                <input
                    type="text"
                    placeholder="Buscar producto..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 w-64"
                />
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                >
                    <option value="">Todas las categorías</option>
                    {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
            </div>

            {/* Tabla */}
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
                                <th className="px-6 py-3 text-left">Categoría</th>
                                <th className="px-6 py-3 text-left">Precio</th>
                                <th className="px-6 py-3 text-left">Stock</th>
                                <th className="px-6 py-3 text-left">Status</th>
                                <th className="px-6 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {products.map((product) => (
                                <tr key={product.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-800">
                                        {product.name}
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">
                                        {product.category?.name}
                                    </td>
                                    <td className="px-6 py-4 text-gray-800">
                                        ${Number(product.price).toLocaleString('es-MX')}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`font-medium ${product.stock <= 3 ? 'text-red-500' : 'text-gray-800'}`}>
                                            {product.stock}
                                            {product.stock <= 3 && ' ⚠️'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium
                                            ${product.status === 'active'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-gray-100 text-gray-500'
                                            }`}>
                                            {product.status === 'active' ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => openModal(product)}
                                            className="text-blue-500 hover:text-blue-700 font-medium"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product)}
                                            className="text-red-500 hover:text-red-700 font-medium"
                                        >
                                            Desactivar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            {modal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-screen overflow-y-auto">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">
                            {editing ? 'Editar producto' : 'Nuevo producto'}
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    rows={3}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Precio</label>
                                    <input
                                        type="number"
                                        value={form.price}
                                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                                        required
                                        min="0"
                                        step="0.01"
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                                    <input
                                        type="number"
                                        value={form.stock}
                                        onChange={(e) => setForm({ ...form, stock: e.target.value })}
                                        required
                                        min="0"
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                                <select
                                    value={form.category_id}
                                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                >
                                    <option value="">Selecciona una categoría</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select
                                    value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                                >
                                    <option value="active">Activo</option>
                                    <option value="inactive">Inactivo</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Imagen</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                                />
                            </div>

                            <div className="flex gap-3 justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg font-medium transition disabled:opacity-50"
                                >
                                    {saving ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}