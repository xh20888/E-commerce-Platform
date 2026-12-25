<template>
  <section class="admin-page">
    <header class="admin-page__header admin-page__header--split">
      <div>
        <h2>订单统计</h2>
        <p>基于订单管理中的当前数据，统计订单数量、成交金额与状态分布。</p>
      </div>
      <el-button :loading="loading" @click="fetchData">刷新数据</el-button>
    </header>

    <div v-loading="loading" class="stats-body">
      <template v-if="data">
        <template v-if="data.summary.totalOrders > 0">
          <el-row :gutter="16">
            <el-col :xs="24" :sm="12" :lg="6" class="stat-col">
              <SummaryCard
                label="订单总数"
                :value="data.summary.totalOrders"
                suffix="笔"
                hint="全部状态订单"
                tone="blue"
              />
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6" class="stat-col">
              <SummaryCard
                label="成交金额"
                :value="formatAmount(data.summary.totalAmount)"
                prefix="￥"
                :hint="`成交 ${data.summary.dealOrderCount} 笔 · 客单价 ￥${formatAmount(data.summary.averageOrderAmount)}`"
                tone="orange"
              />
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6" class="stat-col">
              <SummaryCard
                label="待发货订单"
                :value="data.summary.pendingShipCount"
                suffix="笔"
                hint="已付款、等待发货"
                tone="red"
              />
            </el-col>
            <el-col :xs="24" :sm="12" :lg="6" class="stat-col">
              <SummaryCard
                label="订单完成率"
                :value="data.summary.completionRate.toFixed(1)"
                suffix="%"
                :hint="`已完成 ${data.summary.completedCount} 笔 / 成交订单`"
                tone="green"
              />
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :xs="24" :lg="12" class="chart-col">
              <el-card shadow="never" class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span class="chart-title">订单状态分布</span>
                    <span class="chart-hint">全部 {{ data.summary.totalOrders }} 笔订单</span>
                  </div>
                </template>
                <EChart :option="statusChartOption" height="300px" />
              </el-card>
            </el-col>

            <el-col :xs="24" :lg="12" class="chart-col">
              <el-card shadow="never" class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span class="chart-title">支付方式分布</span>
                    <span class="chart-hint">按订单笔数统计</span>
                  </div>
                </template>
                <EChart :option="paymentChartOption" height="300px" />
              </el-card>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="24" class="chart-col">
              <el-card shadow="never" class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span class="chart-title">每日订单与成交趋势</span>
                    <span class="chart-hint">
                      订单数量含全部状态；成交金额仅统计已付款、已发货、已完成订单
                    </span>
                  </div>
                </template>
                <EChart :option="trendChartOption" height="340px" />
              </el-card>
            </el-col>
          </el-row>
        </template>

        <el-card v-else shadow="never">
          <el-empty description="暂无订单数据" />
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
import { getOrderStatistics } from '@/api/stats'
import { formatAmount } from '@/utils/format'
import { ORDER_STATUS_COLORS } from '@/utils/order'

const PAYMENT_COLORS = ['#409eff', '#67c23a', '#e6a23c', '#8e6cef', '#f56c6c']

const loading = ref(false)
const data = ref(null)

const statusChartOption = computed(() => {
  const list = data.value?.statusStats || []

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}<br/>{c} 笔（{d}%）'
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
        name: '订单状态',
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
          formatter: '{b}\n{c} 笔'
        },
        labelLine: {
          length: 12,
          length2: 10
        },
        data: list.map((item) => ({
          name: item.label,
          value: item.value,
          itemStyle: { color: ORDER_STATUS_COLORS[item.status] || '#909399' }
        }))
      }
    ]
  }
})

const paymentChartOption = computed(() => {
  const list = data.value?.paymentStats || []

  return {
    color: PAYMENT_COLORS,
    tooltip: {
      trigger: 'item',
      formatter: '{b}<br/>{c} 笔（{d}%）'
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
        name: '支付方式',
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
          formatter: '{b}\n{c} 笔'
        },
        labelLine: {
          length: 12,
          length2: 10
        },
        data: list
      }
    ]
  }
})

const trendChartOption = computed(() => {
  const list = data.value?.dailyStats || []

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter(params) {
        const rows = params.map((item) => {
          if (item.seriesName === '成交金额') {
            return `${item.marker}${item.seriesName}：￥${formatAmount(item.value)}`
          }
          return `${item.marker}${item.seriesName}：${item.value} 笔`
        })
        return [params[0]?.axisValue || '', ...rows].join('<br/>')
      }
    },
    legend: {
      top: 0,
      right: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { color: '#606266' }
    },
    grid: {
      left: 32,
      right: 32,
      top: 48,
      bottom: 8,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: list.map((item) => item.date),
      boundaryGap: true,
      axisTick: { alignWithLabel: true },
      axisLine: { lineStyle: { color: '#dcdfe6' } },
      axisLabel: {
        color: '#909399',
        formatter: (value) => value.slice(5)
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '订单数量（笔）',
        minInterval: 1,
        nameTextStyle: { color: '#909399' },
        axisLabel: { color: '#909399' },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#ebeef5' } }
      },
      {
        type: 'value',
        name: '成交金额（元）',
        nameTextStyle: { color: '#909399' },
        axisLabel: { color: '#909399' },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '订单数量',
        type: 'bar',
        barMaxWidth: 30,
        data: list.map((item) => item.orderCount),
        itemStyle: {
          color: '#409eff',
          borderRadius: [4, 4, 0, 0]
        },
        label: {
          show: true,
          position: 'top',
          color: '#409eff',
          fontSize: 12
        }
      },
      {
        name: '成交金额',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        data: list.map((item) => item.orderAmount),
        lineStyle: { width: 3, color: '#e6a23c' },
        itemStyle: { color: '#e6a23c' },
        areaStyle: { color: 'rgba(230, 162, 60, 0.1)' }
      }
    ]
  }
})

async function fetchData() {
  loading.value = true
  try {
    data.value = await getOrderStatistics()
  } catch (error) {
    ElMessage.error(error.message || '订单统计加载失败')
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
