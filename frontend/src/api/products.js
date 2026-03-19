import api from './axios'

export const getProducts  = (params) => api.get('/products', { params })
export const getProduct   = (id) => api.get(`/products/${id}`)

export const createProduct = (data) => api.post('/products', data)
// ↑ axios detecta que es FormData y pone multipart solo

export const updateProduct = (id, data) => {
    data.append('_method', 'PUT')
    return api.post(`/products/${id}`, data)
}

export const deleteProduct = (id) => api.delete(`/products/${id}`)