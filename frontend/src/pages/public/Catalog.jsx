import { useState, useEffect, useCallback } from 'react'
import { getProducts } from '../../api/products'
import { getCategories } from '../../api/categories'

const WHATSAPP_PHONE = '528781451570'
const PER_PAGE = 12

export default function Catalog() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [sortBy, setSortBy] = useState('default')
  const [currentPage, setCurrentPage] = useState(1)
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => { fetchCategories() }, [])
  useEffect(() => { fetchProducts() }, [selectedCategory, search])
  useEffect(() => { setCurrentPage(1) }, [selectedCategory, search, sortBy])

  // Debounce del buscador
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  const fetchCategories = async () => {
    try {
      const { data } = await getCategories()
      setCategories(data.data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const params = {}
      if (selectedCategory) params.category_id = selectedCategory
      if (search) params.search = search
      const { data } = await getProducts(params)
      setProducts(data.data)
    } catch {
      setError('No se pudieron cargar los productos.')
    } finally {
      setLoading(false)
    }
  }

  // Ordenamiento local
  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price
    if (sortBy === 'price_desc') return b.price - a.price
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    return 0
  })

  // Paginación
  const totalPages = Math.ceil(sortedProducts.length / PER_PAGE)
  const paginated = sortedProducts.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE)

  // Carrito
  const addToCart = (product) => {
    setCart(prev => {
      const exists = prev.find(i => i.id === product.id)
      if (exists) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...product, qty: 1 }]
    })
    setCartOpen(true)
  }

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id))

  const cartTotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0)
  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0)

  const sendCartWhatsApp = () => {
    const lines = cart.map(i =>
      `• ${i.name} x${i.qty} — $${Number(i.price * i.qty).toLocaleString('es-MX')}`
    ).join('\n')
    const message = encodeURIComponent(
      `Hola! Me interesan estos productos:\n\n${lines}\n\n*Total: $${Number(cartTotal).toLocaleString('es-MX')} MXN*\n\n¿Están disponibles?`
    )
    window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${message}`, '_blank')
  }

  const handleWhatsApp = (product) => {
    const message = encodeURIComponent(
      `Hola! Me interesa: *${product.name}*\nPrecio: $${Number(product.price).toLocaleString('es-MX')} MXN\n¿Está disponible?`
    )
    window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${message}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: 'system-ui, sans-serif' }}>

      {/* ── NAVBAR ─────────────────────────────── */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center text-white text-sm font-bold">M</div>
            <span className="font-semibold text-gray-900 text-base hidden sm:block">Mi Tienda</span>
          </div>

          {/* Buscador */}
          <div className="relative flex-1 max-w-md">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar productos..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-100 rounded-lg border border-transparent focus:outline-none focus:bg-white focus:border-gray-300 transition-all"
            />
            {searchInput && (
              <button onClick={() => { setSearchInput(''); setSearch('') }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                ✕
              </button>
            )}
          </div>

          {/* Carrito */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative shrink-0 flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span className="hidden sm:inline">Carrito</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-green-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────── */}
      <section className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">Catálogo oficial</p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
              Productos de calidad
            </h1>
            <p className="text-gray-400 text-sm max-w-sm">
              Realiza tu pedido directo por WhatsApp. Rápido, fácil y sin complicaciones.
            </p>
          </div>
          <div className="flex items-center gap-8">
            <Stat value={products.length} label="Productos" />
            <div className="w-px h-10 bg-gray-700" />
            <Stat value={categories.length} label="Categorías" />
          </div>
        </div>
      </section>

      {/* ── FILTROS + SORT ─────────────────────── */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Categorías scrollable */}
          <div className="flex items-center gap-2 overflow-x-auto py-3 scrollbar-none">
            <FilterPill active={!selectedCategory} onClick={() => setSelectedCategory('')}>
              Todos
            </FilterPill>
            {categories.map(cat => (
              <FilterPill
                key={cat.id}
                active={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
              </FilterPill>
            ))}
          </div>

          {/* Info + Sort */}
          <div className="flex items-center justify-between py-2 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {loading ? 'Cargando...' : `${sortedProducts.length} productos`}
            </p>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-700 focus:outline-none focus:border-gray-400"
            >
              <option value="default">Ordenar por</option>
              <option value="price_asc">Precio: menor a mayor</option>
              <option value="price_desc">Precio: mayor a menor</option>
              <option value="name">Nombre A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── CONTENIDO ──────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Skeleton */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(PER_PAGE)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                <div className="h-52 bg-gray-200" />
                <div className="p-4 space-y-2">
                  <div className="h-2.5 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-4/5" />
                  <div className="h-4 bg-gray-200 rounded w-3/5" />
                  <div className="h-6 bg-gray-200 rounded w-2/5 mt-1" />
                  <div className="h-9 bg-gray-200 rounded-xl mt-3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">😕</div>
            <p className="text-gray-500">{error}</p>
            <button onClick={fetchProducts} className="mt-4 text-sm text-gray-700 underline">
              Intentar de nuevo
            </button>
          </div>
        )}

        {/* Sin resultados */}
        {!loading && !error && paginated.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-gray-600 font-medium">No se encontraron productos</p>
            <p className="text-gray-400 text-sm mt-1">Intenta con otra búsqueda o categoría</p>
            <button
              onClick={() => { setSearchInput(''); setSearch(''); setSelectedCategory('') }}
              className="mt-4 text-sm bg-gray-900 text-white px-4 py-2 rounded-lg"
            >
              Limpiar filtros
            </button>
          </div>
        )}

        {/* Grid de productos */}
        {!loading && !error && paginated.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {paginated.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onWhatsApp={handleWhatsApp}
                  onAddCart={addToCart}
                />
              ))}
            </div>

            {/* ── PAGINADOR ─────────────────────── */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-1">
                {/* Anterior */}
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 rounded-lg text-sm border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  ← Anterior
                </button>

                {/* Páginas */}
                <div className="flex gap-1">
                  {generatePages(currentPage, totalPages).map((page, i) =>
                    page === '...' ? (
                      <span key={i} className="px-3 py-2 text-sm text-gray-400">…</span>
                    ) : (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors
                          ${currentPage === page
                            ? 'bg-gray-900 text-white'
                            : 'border border-gray-200 text-gray-600 hover:bg-gray-100'
                          }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>

                {/* Siguiente */}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 rounded-lg text-sm border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Siguiente →
                </button>
              </div>
            )}

            {/* Info paginación */}
            <p className="text-center text-xs text-gray-400 mt-3">
              Mostrando {(currentPage - 1) * PER_PAGE + 1}–{Math.min(currentPage * PER_PAGE, sortedProducts.length)} de {sortedProducts.length} productos
            </p>
          </>
        )}
      </main>

      {/* ── FOOTER ─────────────────────────────── */}
      <footer className="mt-16 border-t border-gray-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-gray-400 text-sm">© {new Date().getFullYear()} Mi Tienda · Pedidos por WhatsApp</p>
        </div>
      </footer>

      {/* ── CARRITO LATERAL ────────────────────── */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setCartOpen(false)}
          />

          {/* Panel */}
          <div className="relative w-full max-w-sm bg-white h-full flex flex-col shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">
                Tu carrito
                {cartCount > 0 && (
                  <span className="ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                )}
              </h2>
              <button onClick={() => setCartOpen(false)} className="text-gray-400 hover:text-gray-700 text-xl">✕</button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <div className="text-5xl mb-3">🛒</div>
                  <p className="text-sm">Tu carrito está vacío</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-3 items-start">
                    <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                      {item.image_path ? (
                        <img
                          src={`http://localhost:8000/storage/${item.image_path}`}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        ${Number(item.price).toLocaleString('es-MX')} × {item.qty}
                      </p>
                      <p className="text-sm font-semibold text-gray-900 mt-0.5">
                        ${Number(item.price * item.qty).toLocaleString('es-MX')}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-gray-300 hover:text-red-400 text-lg shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer carrito */}
            {cart.length > 0 && (
              <div className="px-5 py-4 border-t border-gray-200 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-bold text-gray-900">
                    ${Number(cartTotal).toLocaleString('es-MX')} MXN
                  </span>
                </div>
                <button
                  onClick={sendCartWhatsApp}
                  className="w-full py-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Pedir todo por WhatsApp
                </button>
                <button
                  onClick={() => setCart([])}
                  className="w-full py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Vaciar carrito
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── SUBCOMPONENTES ──────────────────────────────────

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="text-gray-500 text-xs uppercase tracking-widest mt-0.5">{label}</p>
    </div>
  )
}

function FilterPill({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-all whitespace-nowrap
        ${active
          ? 'bg-gray-900 text-white border-gray-900'
          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
        }`}
    >
      {children}
    </button>
  )
}

function ProductCard({ product, onWhatsApp, onAddCart }) {
  const inStock = product.stock > 0
  const lowStock = product.stock <= 3 && product.stock > 0

  return (
    <article className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">

      {/* Imagen */}
      <div className="relative h-52 bg-gray-100 overflow-hidden">
        {product.image_path ? (
          <img
            src={`http://localhost:8000/storage/${product.image_path}`}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">📦</div>
        )}

        {!inStock && (
          <div className="absolute inset-0 bg-white/75 flex items-center justify-center">
            <span className="bg-gray-800 text-white text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wide">
              Sin stock
            </span>
          </div>
        )}

        {lowStock && (
          <span className="absolute top-2 left-2 bg-amber-400 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full">
            ¡Últimos {product.stock}!
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
          {product.category?.name || 'General'}
        </p>
        <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 flex-1 mb-2">
          {product.name}
        </h3>
        <p className="text-lg font-bold text-gray-900 mb-3">
          ${Number(product.price).toLocaleString('es-MX')}
          <span className="text-xs font-normal text-gray-400 ml-1">MXN</span>
        </p>

        {/* Botones */}
        {inStock ? (
          <div className="flex gap-2">
            <button
              onClick={() => onAddCart(product)}
              className="flex-1 py-2 rounded-xl text-sm font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors"
            >
              + Agregar
            </button>
            <button
              onClick={() => onWhatsApp(product)}
              className="p-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white transition-colors"
              title="Pedir por WhatsApp"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </button>
          </div>
        ) : (
          <button disabled className="w-full py-2 rounded-xl text-sm bg-gray-100 text-gray-400 cursor-not-allowed">
            Sin stock
          </button>
        )}
      </div>
    </article>
  )
}

// Genera los números del paginador con "..."
function generatePages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, '...', total]
  if (current >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total]
  return [1, '...', current - 1, current, current + 1, '...', total]
}