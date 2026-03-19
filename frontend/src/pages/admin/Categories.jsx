import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import {
    getCategories, createCategory,
    updateCategory, deleteCategory
} from '../../api/categories'

export default function Categories() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [modal, setModal] = useState(false)
    const [editing, setEditing] = useState(null)
    const [form, setForm] = useState({ name: '' })
    const [saving, setSaving] = useState(false)

    useEffect(() => { fetchCategories() }, [])

    const fetchCategories = async () => {
        try {
            const { data } = await getCategories()
            setCategories(data.data)
        } catch {
            toast.error('Error al cargar categorías')
        } finally {
            setLoading(false)
        }
    }

    const openModal = (category = null) => {
        setEditing(category)
        setForm({ name: category?.name || '' })
        setModal(true)
    }

    const closeModal = () => {
        setModal(false)
        setEditing(null)
        setForm({ name: '' })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            if (editing) {
                await updateCategory(editing.id, form)
                toast.success('Categoría actualizada')
            } else {
                await createCategory(form)
                toast.success('Categoría creada')
            }
            fetchCategories()
            closeModal()
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error al guardar')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (category) => {
        if (!confirm(`¿Eliminar "${category.name}"?`)) return
        try {
            await deleteCategory(category.id)
            toast.success('Categoría eliminada')
            fetchCategories()
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error al eliminar')
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Categorías</h2>
                <button
                    onClick={() => openModal()}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                    + Nueva categoría
                </button>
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
                                <th className="px-6 py-3 text-left">ID</th>
                                <th className="px-6 py-3 text-left">Nombre</th>
                                <th className="px-6 py-3 text-left">Slug</th>
                                <th className="px-6 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {categories.map((cat) => (
                                <tr key={cat.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-gray-400">{cat.id}</td>
                                    <td className="px-6 py-4 font-medium text-gray-800">{cat.name}</td>
                                    <td className="px-6 py-4 text-gray-400 font-mono">{cat.slug}</td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => openModal(cat)}
                                            className="text-blue-500 hover:text-blue-700 font-medium"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDelete(cat)}
                                            className="text-red-500 hover:text-red-700 font-medium"
                                        >
                                            Eliminar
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
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">
                            {editing ? 'Editar categoría' : 'Nueva categoría'}
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nombre
                                </label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ name: e.target.value })}
                                    placeholder="Ej: Ropa Hombre"
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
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