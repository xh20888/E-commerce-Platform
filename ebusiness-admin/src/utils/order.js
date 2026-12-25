export const ORDER_STATUS_MAP = {
  pending: { label: '待付款', type: 'warning' },
  paid: { label: '待发货', type: 'danger' },
  shipped: { label: '已发货', type: 'primary' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'info' }
}

export const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUS_MAP).map(([value, item]) => ({
  value,
  label: item.label
}))

export const ORDER_STATUS_COLORS = {
  pending: '#e6a23c',
  paid: '#f56c6c',
  shipped: '#409eff',
  completed: '#67c23a',
  cancelled: '#909399'
}
