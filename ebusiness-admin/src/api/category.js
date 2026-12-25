import { apiDelete, apiGet, apiPost, apiPut } from './http'

export function getCategoryList({ keyword = '' } = {}) {
  return apiGet('/categories', { keyword }).then((list) => ({
    list,
    total: list.length
  }))
}

export function getCategoryOptions() {
  return apiGet('/categories').then((list) =>
    list
      .map((category) => ({ id: category.id, name: category.name }))
      .sort((a, b) => Number(a.id) - Number(b.id))
  )
}

export function createCategory(payload) {
  return apiPost('/categories', payload)
}

export function updateCategory(id, payload) {
  return apiPut(`/categories/${id}`, payload)
}

export function deleteCategory(id) {
  return apiDelete(`/categories/${id}`)
}

export function resetCategories() {
  return apiPost('/categories/reset')
}
