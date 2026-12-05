<template>
  <section class="personal-income" aria-labelledby="personal-income-heading">
    <h3 id="personal-income-heading">本人收益</h3>
    <p class="income-scope">统计当前账号的全部订单，按毕业届与建单时间筛选。预计收益为约定应收减去退款和派单金额；实际收付净额为已收减去退款和已付处理费。</p>

    <dl class="income-summary">
      <div v-for="metric in metrics" :key="metric.key" class="income-metric">
        <dt>{{ metric.label }}</dt>
        <dd :class="{ 'income-negative': totals[metric.key] < 0 }">{{ formatMoney(totals[metric.key]) }}</dd>
      </div>
    </dl>

    <el-button type="primary" plain class="income-list-toggle" @click="detailsOpen = true">
      查看收益订单明细（{{ orders.length }} 单）
    </el-button>

    <el-dialog
      v-model="detailsOpen"
      title="本人收益订单明细"
      class="income-orders-dialog"
      width="min(1260px, calc(100vw - 32px))"
      align-center
      append-to-body
    >
      <p class="income-dialog-scope">毕业届 · {{ graduationLabel }}　建单时间 · {{ timeLabel }}</p>
      <div class="income-filters">
        <label class="income-filter">
          <span>关键词</span>
          <el-input v-model="filters.keyword" aria-label="关键词" placeholder="搜索编号或题目" clearable />
        </label>
        <label class="income-filter">
          <span>接单人</span>
          <el-select v-model="filters.receiver" aria-label="接单人" placeholder="全部接单人">
            <el-option label="全部接单人" value="" />
            <el-option v-for="name in receiverOptions" :key="name" :label="name" :value="name" />
          </el-select>
        </label>
        <label class="income-filter">
          <span>处理人</span>
          <el-select v-model="filters.handler" aria-label="处理人" placeholder="全部处理人">
            <el-option label="全部处理人" value="" />
            <el-option v-for="name in handlerOptions" :key="name" :label="name" :value="name" />
          </el-select>
        </label>
        <label class="income-filter">
          <span>收款状态</span>
          <el-select v-model="filters.receipt" aria-label="收款状态" placeholder="全部收款状态">
            <el-option label="全部收款状态" value="" />
            <el-option label="未收款" value="unpaid" />
            <el-option label="部分收款" value="partial" />
            <el-option label="已结清" value="settled" />
            <el-option label="无应收" value="not-due" />
          </el-select>
        </label>
        <div class="income-filter-actions">
          <el-button :aria-expanded="moreFilters" @click="moreFilters = !moreFilters">{{ moreFilters ? '收起筛选' : '更多筛选' }}</el-button>
          <el-button text @click="resetFilters">重置筛选</el-button>
        </div>
        <template v-if="moreFilters">
          <label class="income-filter">
            <span>处理费状态</span>
            <el-select v-model="filters.handlerPayment" aria-label="处理费状态" placeholder="全部处理费状态">
              <el-option label="全部处理费状态" value="" />
              <el-option label="无需支付" value="not-due" />
              <el-option label="未支付" value="unpaid" />
              <el-option label="部分支付" value="partial" />
              <el-option label="已付清" value="settled" />
            </el-select>
          </label>
          <label class="income-filter">
            <span>预计收益</span>
            <el-select v-model="filters.profit" aria-label="预计收益" placeholder="全部预计收益">
              <el-option label="全部预计收益" value="" />
              <el-option label="盈利" value="profit" />
              <el-option label="持平" value="even" />
              <el-option label="亏损" value="loss" />
            </el-select>
          </label>
        </template>
      </div>
      <div id="personal-income-orders">
        <el-table
          :data="filteredOrders"
          :default-sort="sort || {}"
          @sort-change="onSortChanged"
          row-key="id"
          size="small"
          max-height="46vh"
          :empty-text="orders.length ? '没有符合筛选条件的订单' : '当前统计范围内暂无订单'"
          aria-label="本人收益订单明细"
        >
          <el-table-column label="订单" width="245" fixed="left">
            <template #default="{ row }">
              <el-button link type="primary" class="income-order-link" @click="openOrder(row.id)">
                {{ row.orderCode ? row.orderCode + ' · ' : '' }}{{ row.title?.trim() || '待补充题目' }}
              </el-button>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="建单日期" width="105" sortable>
            <template #default="{ row }">{{ row.createdAt?.slice(0, 10) || '—' }}</template>
          </el-table-column>
          <el-table-column prop="receiver" label="接单人" min-width="66" show-overflow-tooltip>
            <template #default="{ row }"><span class="income-person">{{ row.receiver }}</span></template>
          </el-table-column>
          <el-table-column prop="handler" label="处理人" min-width="66" show-overflow-tooltip>
            <template #default="{ row }"><span class="income-person">{{ row.handler }}</span></template>
          </el-table-column>
          <el-table-column
            v-for="column in moneyColumns"
            :key="column.key"
            :prop="column.key"
            :label="column.label"
            :min-width="column.width"
            align="right"
            sortable
          >
            <template #default="{ row }">
              <span :class="{ 'income-negative': row[column.key] < 0 }">{{ formatMoney(row[column.key]) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <div class="income-result">
          <strong>筛选结果合计（{{ filteredOrders.length }} 单）</strong>
          <span v-for="metric in metrics" :key="metric.key">
            {{ metric.label }}
            <strong :class="{ 'income-negative': filteredTotals[metric.key] < 0 }">{{ formatMoney(filteredTotals[metric.key]) }}</strong>
          </span>
        </div>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'

const props = defineProps({
  orders: { type: Array, required: true },
  scope: { type: Object, required: true },
  initialDetails: { type: Object, default: null },
})
const emit = defineEmits(['navigate-order'])

const metrics = [
  { key: 'cashNet', label: '实际收付净额', width: 112 },
  { key: 'projectedProfit', label: '预计订单收益', width: 112 },
  { key: 'customerDue', label: '待收金额' },
  { key: 'handlerDue', label: '处理费待付' },
]
const moneyColumns = [
  { key: 'totalAmount', label: '约定应收', width: 100 },
  { key: 'paidAmount', label: '已收', width: 89 },
  { key: 'refundAmount', label: '退款', width: 72 },
  { key: 'dispatchAmount', label: '派单金额', width: 100 },
  { key: 'handlerPaidAmount', label: '已付处理费', width: 102 },
  ...metrics.slice(0, 2),
]

const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' })
const formatMoney = value => currency.format(value)
const cents = amount => Math.round(amount * 100)
const sumMoney = (orders, key) => orders.reduce((sum, order) => sum + cents(order[key]), 0) / 100
const summarize = orders => Object.fromEntries(metrics.map(({ key }) => [key, sumMoney(orders, key)]))
const totals = computed(() => summarize(props.orders))

const emptyFilters = { keyword: '', receiver: '', handler: '', receipt: '', handlerPayment: '', profit: '' }
const detailsOpen = ref(!!props.initialDetails)
const moreFilters = ref(props.initialDetails?.moreFilters ?? false)
const filters = reactive({ ...emptyFilters, ...props.initialDetails?.filters })
const sort = ref(props.initialDetails ? props.initialDetails.sort : { prop: 'createdAt', order: 'descending' })
const graduationLabel = computed(() => props.scope.graduationYear ? `${props.scope.graduationYear}届` : '全部届')
const timeLabel = computed(() => {
  const { year, month } = props.scope
  if (month) return `${year}年${month}月`
  return year ? `${year}年全年` : '所有历史数据'
})

function personOptions(key) {
  return [...new Set(props.orders.map(order => order[key]).filter(Boolean))]
    .sort((a, b) => a === '本人' ? -1 : b === '本人' ? 1 : a.localeCompare(b, 'zh-CN'))
}
const receiverOptions = computed(() => personOptions('receiver'))
const handlerOptions = computed(() => personOptions('handler'))

function paymentState(amount, paid, due) {
  if (amount <= 0) return 'not-due'
  if (due <= 0) return 'settled'
  return paid > 0 ? 'partial' : 'unpaid'
}

const filteredOrders = computed(() => {
  const keyword = filters.keyword.trim().toLowerCase()
  return props.orders.filter(order => {
    if (keyword && ![order.orderCode, order.title].some(value => value?.toLowerCase().includes(keyword))) return false
    if (filters.receiver && order.receiver !== filters.receiver) return false
    if (filters.handler && order.handler !== filters.handler) return false
    if (filters.receipt && paymentState(order.totalAmount, order.paidAmount, order.customerDue) !== filters.receipt) return false
    if (filters.handlerPayment && paymentState(order.dispatchAmount, order.handlerPaidAmount, order.handlerDue) !== filters.handlerPayment) return false
    const profit = order.projectedProfit > 0 ? 'profit' : order.projectedProfit < 0 ? 'loss' : 'even'
    return !filters.profit || filters.profit === profit
  })
})
const filteredTotals = computed(() => summarize(filteredOrders.value))

function resetFilters() {
  Object.assign(filters, emptyFilters)
}

function onSortChanged({ prop, order }) {
  sort.value = order ? { prop, order } : null
}

function openOrder(id) {
  emit('navigate-order', id, { filters: { ...filters }, moreFilters: moreFilters.value, sort: sort.value })
}
</script>

<style scoped>
.personal-income {
  min-width: 0;
  margin-bottom: 16px;
}
.personal-income h3 {
  margin: 0;
  font-size: 15px;
  color: var(--gt-text-heading);
}
.income-scope {
  margin: 6px 0 14px;
  font-size: 13px;
  line-height: 1.5;
}
.income-scope,
.income-person {
  color: var(--gt-text-heading);
  font-weight: 600;
}
.income-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin: 0 0 18px;
}
.income-metric {
  padding: 11px 14px;
  border: 1px solid var(--gt-border);
  border-radius: 10px;
  background: var(--gt-surface-subtle);
}
.income-metric:first-child {
  border-color: var(--gt-success-border);
  background: var(--gt-success-surface);
}
.income-metric dt {
  font-size: 12px;
  font-weight: 600;
  color: var(--gt-text-main);
}
.income-metric dd {
  margin: 4px 0 0;
  color: var(--gt-text-heading);
  font-size: clamp(15px, 2vw, 22px);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.income-negative, .income-metric dd.income-negative {
  color: var(--gt-text-danger);
}
.income-dialog-scope {
  margin: 0 0 12px;
  color: var(--gt-text-body);
}
.income-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 10px 12px;
  margin-bottom: 14px;
}
.income-filter {
  flex: 1 1 142px;
  min-width: 0;
  color: var(--gt-text-body);
  font-size: 13px;
}
.income-filter > span {
  display: block;
  margin-bottom: 4px;
}
.income-filter-actions {
  flex-shrink: 0;
}
.income-result {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 8px 18px;
  padding-top: 12px;
  border-top: 1px solid var(--gt-border);
  color: var(--gt-text-body);
  text-align: left;
}
.income-order-link {
  max-width: 100%;
  height: auto;
  text-align: left;
}
.income-order-link :deep(span) {
  display: block;
  white-space: normal;
  overflow-wrap: anywhere;
}
@media (max-width: 1050px) {
  .income-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
