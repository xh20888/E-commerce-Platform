import { apiDelete, apiGet, apiPost, apiPut } from './http'

export function getProductList(params = {}) {
  return apiGet('/products', params)
}

export function createProduct(payload) {
  return apiPost('/products', payload)
}

export function updateProduct(id, payload) {
  return apiPut(`/products/${id}`, payload)
}

export function deleteProduct(id) {
  return apiDelete(`/products/${id}`)
}

export function resetProducts() {
  return apiPost('/products/reset')
}
