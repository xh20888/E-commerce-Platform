<template>
  <section class="admin-page">
    <header class="admin-page__header admin-page__header--split">
      <div>
        <h2>销量统计</h2>
        <p>基于订单明细统计商品销量与销售额；仅统计已付款、已发货和已完成订单。</p>
      </div>
      <el-button :loading="loading" @click="fetchData">刷新数据</el-button>
    </header>

    <div v-loading="loading" class="stats-body">
      <template v-if="data">
        <template v-if="data.productStats.length > 0">
          <el-row :gutter="16">
            <el-col :xs="24" :sm="12" :lg="6" class="stat-col">
              <SummaryCard
                label="销售件数"
                :value="data.summary.totalQuantity"
                suffix="件"
                :hint="`来自 ${data.summary.dealOrderCount} 笔成交订单`"
                tone="blue"
              />
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6" class="stat-col">
              <SummaryCard
                label="销售额"
                :value="formatAmount(data.summary.totalAmount)"
                prefix="￥"
                hint="按订单明细金额汇总"
                tone="orange"
              />
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6" class="stat-col">
              <SummaryCard
                label="有销量商品"
                :value="data.summary.productCount"
                suffix="件"
                hint="至少售出一件的商品"
                tone="green"
              />
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6" class="stat-col">
              <SummaryCard
                label="热销商品"
                :value="data.summary.topProductName"
                hint="按销售件数排名第一"
                tone="purple"
              />
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :xs="24" :lg="12" class="chart-col">
              <el-card shadow="never" class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span class="chart-title">商品销量 Top 8</span>
                    <span class="chart-hint">按销售件数排序</span>
                  </div>
                </template>
                <EChart :option="topProductChartOption" height="360px" />
              </el-card>
            </el-col>

            <el-col :xs="24" :lg="12" class="chart-col">
              <el-card shadow="never" class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span class="chart-title">各类型销售额占比</span>
                    <span class="chart-hint">按订单明细金额统计</span>
                  </div>
                </template>
                <EChart :option="categoryChartOption" height="360px" />
              </el-card>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="24" class="chart-col">
              <el-card shadow="never" class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span class="chart-title">商品销售明细</span>
                    <span class="chart-hint">共 {{ data.productStats.length }} 件商品有销售记录</span>
                  </div>
                </template>

                <el-table
                  :data="data.productStats"
                  row-key="productId"
                  border
                  stripe
                >
                  <el-table-column prop="rank" label="排名" width="70" align="center" />
                  <el-table-column prop="productName" label="商品名称" min-width="190" />
                  <el-table-column prop="categoryName" label="商品类型" min-width="120" />
                  <el-table-column prop="quantity" label="销售件数" width="110" align="right" sortable />
                  <el-table-column prop="amount" label="销售额" width="140" align="right" sortable>
                    <template #default="{ row }">￥{{ formatAmount(row.amount) }}</template>
                  </el-table-column>
                  <el-table-column prop="orderCount" label="订单数" width="100" align="center" sortable />
                  <el-table-column prop="averagePrice" label="销售均价" width="120" align="right">
                    <template #default="{ row }">￥{{ formatAmount(row.averagePrice) }}</template>
                  </el-table-column>
                </el-table>
              </el-card>
            </el-col>
          </el-row>
        </template>

        <el-card v-else shadow="never">
          <el-empty description="暂无销售数据（仅统计已付款、已发货、已完成订单）" />
        </el-card>
      </template>

      <el-card v-else-if="!loading" shadow="never">
        <el-empty description="暂无统计数据" />
      </el-card>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import EChart from '@/components/charts/EChart.vue'
import SummaryCard from '@/components/common/SummaryCard.vue'
import { getSalesStatistics } from '@/api/stats'
import { formatAmount } from '@/utils/format'

const CATEGORY_COLORS = ['#409eff', '#67c23a', '#e6a23c', '#8e6cef', '#f56c6c', '#909399']

const loading = ref(false)
const data = ref(null)

const topProductChartOption = computed(() => {
  const rows = [...(data.value?.productStats || []).slice(0, 8)].reverse()

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter(params) {
        const row = rows[params[0]?.dataIndex]
        if (!row) return ''
        return [
          row.productName,
          `销售数量：${row.quantity} 件`,
          `销售额：￥${formatAmount(row.amount)}`
        ].join('<br/>')
      }
    },
    grid: {
      left: 12,
      right: 42,
      top: 12,
      bottom: 8,
      containLabel: true
    },
    xAxis: {
      type: 'value',
      minInterval: 1,
      name: '件',
      nameTextStyle: { color: '#909399' },
      axisLabel: { color: '#909399' },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#ebeef5' } }
    },
    yAxis: {
      type: 'category',
      data: rows.map((item) => item.productName),
      axisLabel: {
        width: 110,
        overflow: 'truncate',
        color: '#606266'
      },
      axisLine: { lineStyle: { color: '#dcdfe6' } },
      axisTick: { show: false }
    },
    series: [
      {
        name: '销售件数',
        type: 'bar',
        barMaxWidth: 22,
        data: rows.map((item) => item.quantity),
        itemStyle: {
          color: '#409eff',
          borderRadius: [0, 4, 4, 0]
        },
        label: {
          show: true,
          position: 'right',
          color: '#409eff',
          fontSize: 12
        }
      }
    ]
  }
})

const categoryChartOption = computed(() => {
  const list = data.value?.categoryStats || []

  return {
    color: CATEGORY_COLORS,
    tooltip: {
      trigger: 'item',
      formatter: (params) => `${params.name}<br/>￥${formatAmount(params.value)}（${params.percent}%）`
    },
    legend: {
      bottom: 0,
      left: 'center',
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#606266' }
    },
    series: [
      {
        name: '销售额',
        type: 'pie',
        radius: ['46%', '68%'],
        center: ['50%', '43%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 2,
          borderRadius: 4
        },
        label: {
          color: '#606266',
          fontSize: 12,
          lineHeight: 18,
          formatter: '{b}\n{d}%'
        },
        labelLine: {
          length: 12,
          length2: 10
        },
        data: list.map((item) => ({ name: item.name, value: item.amount }))
      }
    ]
  }
})

async function fetchData() {
  loading.value = true
  try {
    data.value = await getSalesStatistics()
  } catch (error) {
    ElMessage.error(error.message || '销量统计加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)
</script>

<style scoped>
.admin-page__header {
  margin-bottom: 16px;
}

.admin-page__header--split {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.admin-page__header h2 {
  margin: 0 0 8px;
  font-size: 20px;
}

.admin-page__header p {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
}

.stats-body {
  min-height: 320px;
}

.stat-col,
.chart-col {
  margin-bottom: 16px;
}

.chart-card {
  height: 100%;
  border: none;
  border-radius: 8px;
}

.chart-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}

.chart-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.chart-hint {
  font-size: 12px;
  line-height: 1.5;
  color: #909399;
  text-align: right;
}
</style>
