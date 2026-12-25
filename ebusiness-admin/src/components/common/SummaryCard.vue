<template>
  <el-card shadow="never" class="summary-card" :class="`summary-card--${tone}`">
    <p class="summary-card__label">{{ label }}</p>
    <p class="summary-card__value" :title="String(value)">
      <span v-if="prefix" class="summary-card__affix">{{ prefix }}</span>
      <span class="summary-card__number">{{ value }}</span>
      <span v-if="suffix" class="summary-card__affix">{{ suffix }}</span>
    </p>
    <p class="summary-card__hint">{{ hint || '\u00a0' }}</p>
  </el-card>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    default: '-'
  },
  prefix: {
    type: String,
    default: ''
  },
  suffix: {
    type: String,
    default: ''
  },
  hint: {
    type: String,
    default: ''
  },
  tone: {
    type: String,
    default: 'blue'
  }
})
</script>

<style scoped>
.summary-card {
  position: relative;
  height: 100%;
  overflow: hidden;
  border: none;
  border-radius: 8px;
}

.summary-card::before {
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  content: '';
  background-color: var(--summary-color, #409eff);
}

.summary-card--blue {
  --summary-color: #409eff;
}

.summary-card--green {
  --summary-color: #67c23a;
}

.summary-card--orange {
  --summary-color: #e6a23c;
}

.summary-card--red {
  --summary-color: #f56c6c;
}

.summary-card--purple {
  --summary-color: #8e6cef;
}

.summary-card__label {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
}

.summary-card__value {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin: 10px 0 6px;
  overflow: hidden;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.25;
  color: #1f2937;
  white-space: nowrap;
}

.summary-card__number {
  overflow: hidden;
  text-overflow: ellipsis;
}

.summary-card__affix {
  flex: none;
  font-size: 15px;
  font-weight: 500;
  color: #6b7280;
}

.summary-card__hint {
  margin: 0;
  overflow: hidden;
  font-size: 12px;
  line-height: 18px;
  color: #909399;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
