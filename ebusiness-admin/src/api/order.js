import { apiDelete, apiGet, apiPost, apiPut } from './http'

export function getOrderList(params = {}) { return apiGet('/orders', params) }
export function getOrder(id) { return apiGet(`/orders/${encodeURIComponent(id)}`) }
export function shipOrder(id) { return apiPut(`/orders/${encodeURIComponent(id)}`, { status: 'shipped' }) }
export function deleteOrder(id) { return apiDelete(`/orders/${encodeURIComponent(id)}`) }
export function resetOrders() { return apiPost('/orders/reset') }
