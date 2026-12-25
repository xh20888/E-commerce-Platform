export const ORDER_STORAGE_KEY = 'ebusiness-admin-orders-v1'

export const DEFAULT_ORDERS = [
  {
    id: 1,
    orderNo: 'DD202612230001',
    buyer: '张伟',
    phone: '13800138001',
    status: 'pending',
    paymentMethod: '微信支付',
    createdAt: '2026-12-23 09:20:15',
    address: '河北省石家庄市桥西区红旗大街 100 号',
    remark: '需要发票',
    totalAmount: 238.8,
    items: [
      { productId: 1, productName: '无线蓝牙耳机', price: 199, quantity: 1 },
      { productId: 4, productName: '手机支架', price: 19.9, quantity: 2 }
    ]
  },
  {
    id: 2,
    orderNo: 'DD202612230002',
    buyer: '李娜',
    phone: '13800138002',
    status: 'paid',
    paymentMethod: '支付宝',
    createdAt: '2026-12-23 08:45:30',
    address: '河北省石家庄市长安区中山东路 200 号',
    remark: '尽快发货',
    totalAmount: 368,
    items: [
      { productId: 2, productName: '机械键盘', price: 329, quantity: 1 },
      { productId: 11, productName: '鼠标垫', price: 39, quantity: 1 }
    ]
  },
  {
    id: 3,
    orderNo: 'DD202612230003',
    buyer: '王强',
    phone: '13800138003',
    status: 'paid',
    paymentMethod: '微信支付',
    createdAt: '2026-12-23 08:10:02',
    address: '河北省石家庄市裕华区槐安东路 300 号',
    remark: '',
    totalAmount: 899,
    items: [
      { productId: 3, productName: '24寸显示器', price: 899, quantity: 1 }
    ]
  },
  {
    id: 4,
    orderNo: 'DD202612220001',
    buyer: '赵敏',
    phone: '13800138004',
    status: 'shipped',
    paymentMethod: '支付宝',
    createdAt: '2026-12-22 21:35:48',
    address: '河北省保定市竞秀区朝阳北大街 400 号',
    remark: '周末送达',
    totalAmount: 159,
    items: [
      { productId: 5, productName: '双肩背包', price: 159, quantity: 1 }
    ]
  },
  {
    id: 5,
    orderNo: 'DD202612220002',
    buyer: '陈晨',
    phone: '13800138005',
    status: 'completed',
    paymentMethod: '微信支付',
    createdAt: '2026-12-22 20:12:11',
    address: '河北省邯郸市丛台区人民路 500 号',
    remark: '',
    totalAmount: 179,
    items: [
      { productId: 6, productName: '保温杯', price: 89, quantity: 1 },
      { productId: 12, productName: '咖啡杯', price: 45, quantity: 2 }
    ]
  },
  {
    id: 6,
    orderNo: 'DD202612220003',
    buyer: '刘洋',
    phone: '13800138006',
    status: 'paid',
    paymentMethod: '支付宝',
    createdAt: '2026-12-22 18:40:26',
    address: '河北省唐山市路南区新华道 600 号',
    remark: '请包装严实一点',
    totalAmount: 398,
    items: [
      { productId: 7, productName: '蓝牙音箱', price: 269, quantity: 1 },
      { productId: 8, productName: '充电宝', price: 129, quantity: 1 }
    ]
  },
  {
    id: 7,
    orderNo: 'DD202612220004',
    buyer: '周婷',
    phone: '13800138007',
    status: 'cancelled',
    paymentMethod: '微信支付',
    createdAt: '2026-12-22 15:22:05',
    address: '河北省石家庄市新华区和平西路 700 号',
    remark: '买家取消',
    totalAmount: 599,
    items: [
      { productId: 9, productName: '智能手表', price: 599, quantity: 1 }
    ]
  },
  {
    id: 8,
    orderNo: 'DD202612210001',
    buyer: '吴昊',
    phone: '13800138008',
    status: 'shipped',
    paymentMethod: '支付宝',
    createdAt: '2026-12-21 19:05:36',
    address: '河北省石家庄市桥西区中山路 800 号',
    remark: '',
    totalAmount: 428,
    items: [
      { productId: 10, productName: '无线鼠标', price: 99, quantity: 1 },
      { productId: 2, productName: '机械键盘', price: 329, quantity: 1 }
    ]
  },
  {
    id: 9,
    orderNo: 'DD202612210002',
    buyer: '徐静',
    phone: '13800138009',
    status: 'completed',
    paymentMethod: '微信支付',
    createdAt: '2026-12-21 14:30:52',
    address: '河北省沧州市运河区解放路 900 号',
    remark: '',
    totalAmount: 59.7,
    items: [
      { productId: 4, productName: '手机支架', price: 19.9, quantity: 3 }
    ]
  },
  {
    id: 10,
    orderNo: 'DD202612210003',
    buyer: '孙磊',
    phone: '13800138010',
    status: 'paid',
    paymentMethod: '支付宝',
    createdAt: '2026-12-21 10:16:27',
    address: '河北省廊坊市广阳区新华路 1000 号',
    remark: '需要发票',
    totalAmount: 258,
    items: [
      { productId: 8, productName: '充电宝', price: 129, quantity: 2 }
    ]
  },
  {
    id: 11,
    orderNo: 'DD202612200001',
    buyer: '马超',
    phone: '13800138011',
    status: 'pending',
    paymentMethod: '微信支付',
    createdAt: '2026-12-20 22:08:19',
    address: '河北省石家庄市长安区体育北大街 1100 号',
    remark: '',
    totalAmount: 1098,
    items: [
      { productId: 3, productName: '24寸显示器', price: 899, quantity: 1 },
      { productId: 1, productName: '无线蓝牙耳机', price: 199, quantity: 1 }
    ]
  },
  {
    id: 12,
    orderNo: 'DD202612200002',
    buyer: '朱琳',
    phone: '13800138012',
    status: 'shipped',
    paymentMethod: '支付宝',
    createdAt: '2026-12-20 16:44:03',
    address: '河北省衡水市桃城区人民路 1200 号',
    remark: '',
    totalAmount: 248,
    items: [
      { productId: 5, productName: '双肩背包', price: 159, quantity: 1 },
      { productId: 6, productName: '保温杯', price: 89, quantity: 1 }
    ]
  },
  {
    id: 13,
    orderNo: 'DD202612190001',
    buyer: '胡军',
    phone: '13800138013',
    status: 'completed',
    paymentMethod: '微信支付',
    createdAt: '2026-12-19 13:25:41',
    address: '河北省邢台市襄都区中兴路 1300 号',
    remark: '',
    totalAmount: 717,
    items: [
      { productId: 9, productName: '智能手表', price: 599, quantity: 1 },
      { productId: 13, productName: '表带', price: 59, quantity: 2 }
    ]
  },
  {
    id: 14,
    orderNo: 'DD202612190002',
    buyer: '郭雪',
    phone: '13800138014',
    status: 'cancelled',
    paymentMethod: '支付宝',
    createdAt: '2026-12-19 09:50:12',
    address: '河北省张家口市桥东区胜利路 1400 号',
    remark: '超时未支付',
    totalAmount: 269,
    items: [
      { productId: 7, productName: '蓝牙音箱', price: 269, quantity: 1 }
    ]
  }
]
