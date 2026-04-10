<template>
  <div class="monitor">
    <h1>全局态势感知</h1>
    <p class="function-description">实时监控全网交易流，发现异常行为并预警，提供资金流动和风险分布的可视化分析</p>
    
    <!-- 态势大屏 -->
    <div class="dashboard">
      <div class="metrics-grid">
        <div class="metric-card" @click="drillDown('activeSandboxes')" :class="{ highlighted: activeMetric === 'activeSandboxes' }">
          <h3>当前活跃沙盒数</h3>
          <div class="metric-value">{{ activeSandboxes }}</div>
          <div class="metric-trend">
            <span class="trend-up">↑ +12%</span>
          </div>
        </div>
        <div class="metric-card" @click="drillDown('totalTransactions')" :class="{ highlighted: activeMetric === 'totalTransactions' }">
          <h3>今日交易总额</h3>
          <div class="metric-value">{{ totalTransactions }} USDC</div>
          <div class="metric-trend">
            <span class="trend-up">↑ +8%</span>
          </div>
        </div>
        <div class="metric-card" @click="drillDown('abnormalRequests')" :class="{ highlighted: activeMetric === 'abnormalRequests' }">
          <h3>异常请求数</h3>
          <div class="metric-value">{{ abnormalRequests }}</div>
          <div class="metric-trend">
            <span class="trend-down">↓ -5%</span>
          </div>
        </div>
        <div class="metric-card" @click="drillDown('riskDistribution')" :class="{ highlighted: activeMetric === 'riskDistribution' }">
          <h3>风险等级分布</h3>
          <div class="risk-distribution">
            <div class="risk-item">
              <span class="risk-dot low"></span>
              <span>低风险: 85%</span>
            </div>
            <div class="risk-item">
              <span class="risk-dot medium"></span>
              <span>中风险: 10%</span>
            </div>
            <div class="risk-item">
              <span class="risk-dot high"></span>
              <span>高风险: 5%</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 图表区域 -->
      <div class="charts-row">
        <!-- 24小时交易趋势 -->
        <div class="chart-container">
          <h3>24小时交易趋势</h3>
          <div id="transactionChart" style="width: 100%; height: 400px;"></div>
        </div>
        
        <!-- 风险等级分布 -->
        <div class="chart-container">
          <h3>风险等级分布</h3>
          <div id="riskChart" style="width: 100%; height: 400px;"></div>
        </div>
      </div>
    </div>
    
    <!-- 风险预警 -->
    <div v-if="showAlert" class="alert alert-danger">
      <div class="alert-header">
        <h3>风险预警</h3>
        <button class="close-btn" @click="showAlert = false">×</button>
      </div>
      <div class="alert-content">
        <p><strong>风险类型：</strong>{{ alertData.type }}</p>
        <p><strong>涉及沙盒：</strong>{{ alertData.sandbox }}</p>
        <p><strong>建议操作：</strong>{{ alertData.action }}</p>
      </div>
    </div>
    
    <!-- 历史数据查询 -->
    <div class="history-section">
      <h2>历史数据查询</h2>
      <div class="search-filters">
        <div class="filter-group">
          <label>时间范围：</label>
          <input type="date" v-model="dateFrom" />
          <span>至</span>
          <input type="date" v-model="dateTo" />
        </div>
        <div class="filter-group">
          <label>沙盒ID：</label>
          <input type="text" v-model="sandboxId" placeholder="输入沙盒ID" />
        </div>
        <div class="filter-group">
          <label>风险类型：</label>
          <select v-model="riskType">
            <option value="all">全部</option>
            <option value="low">低风险</option>
            <option value="medium">中风险</option>
            <option value="high">高风险</option>
          </select>
        </div>
        <button class="btn primary" @click="searchHistory">
          查询
        </button>
      </div>
      
      <div class="history-table">
        <table>
          <thead>
            <tr>
              <th>交易时间</th>
              <th>金额</th>
              <th>状态</th>
              <th>风险等级</th>
              <th>沙盒ID</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="record in historyRecords" 
              :key="record.id"
              :class="{ 
                'highlighted': highlightedRiskLevel === record.riskLevel, 
                'dimmed': highlightedRiskLevel && highlightedRiskLevel !== record.riskLevel 
              }"
            >
              <td>{{ record.time }}</td>
              <td>{{ record.amount }} USDC</td>
              <td :class="record.status">{{ record.status === 'success' ? '成功' : '失败' }}</td>
              <td>
                <span class="risk-badge" :class="record.riskLevel">
                  {{ riskLevelText[record.riskLevel] }}
                </span>
              </td>
              <td>{{ record.sandboxId }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'

// 状态管理
const activeSandboxes = ref(156)
const totalTransactions = ref(12500)
const abnormalRequests = ref(8)
const showAlert = ref(true)
const alertData = ref({
  type: '单笔交易超过限额',
  sandbox: '0x1234567890abcdef',
  action: '立即暂停沙盒并检查交易记录'
})

// 查询参数
const dateFrom = ref('2026-04-12')
const dateTo = ref('2026-04-12')
const sandboxId = ref('')
const riskType = ref('all')

// 风险等级文本
const riskLevelText: Record<string, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险'
}

// 历史记录数据
const historyRecords = ref([
  {
    id: 1,
    time: '2026-04-12 10:00:00',
    amount: 0.5,
    status: 'success',
    riskLevel: 'low',
    sandboxId: '0x1234567890abcdef'
  },
  {
    id: 2,
    time: '2026-04-12 10:05:00',
    amount: 10,
    status: 'failed',
    riskLevel: 'high',
    sandboxId: '0x9876543210fedcba'
  },
  {
    id: 3,
    time: '2026-04-12 10:10:00',
    amount: 0.1,
    status: 'success',
    riskLevel: 'low',
    sandboxId: '0xabcdef1234567890'
  },
  {
    id: 4,
    time: '2026-04-12 10:15:00',
    amount: 5,
    status: 'failed',
    riskLevel: 'medium',
    sandboxId: '0xfedcba9876543210'
  }
])

// 交互状态
const activeMetric = ref('')
const showTrend = ref(false)
const highlightedRiskLevel = ref('')

// 图表引用
const activeSandboxesTrend = ref<HTMLElement>()
const totalTransactionsTrend = ref<HTMLElement>()
const abnormalRequestsTrend = ref<HTMLElement>()
let transactionChart: echarts.ECharts | null = null
let riskChart: echarts.ECharts | null = null
let activeSandboxesTrendChart: echarts.ECharts | null = null
let totalTransactionsTrendChart: echarts.ECharts | null = null
let abnormalRequestsTrendChart: echarts.ECharts | null = null

// 初始化图表
onMounted(() => {
  initTransactionChart()
  initRiskChart()
  initTrendCharts()
  
  // 模拟实时数据更新
  setInterval(() => {
    activeSandboxes.value = Math.floor(Math.random() * 20) + 150
    totalTransactions.value = Math.floor(Math.random() * 1000) + 12000
    abnormalRequests.value = Math.floor(Math.random() * 10)
  }, 5000)
  
  // 模拟风险预警
  setInterval(() => {
    if (Math.random() > 0.8) {
      showAlert.value = true
      const riskTypes = ['单笔交易超过限额', '沙盒资金异常消耗', '白名单地址被篡改']
      alertData.value = {
        type: riskTypes[Math.floor(Math.random() * riskTypes.length)],
        sandbox: '0x' + Math.random().toString(16).substring(2, 18),
        action: '立即暂停沙盒并检查交易记录'
      }
    }
  }, 10000)
})

// 初始化交易趋势图
const initTransactionChart = () => {
  const chartDom = document.getElementById('transactionChart')
  if (chartDom) {
    transactionChart = echarts.init(chartDom)
    
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        }
      },
      legend: {
        data: ['交易金额', '交易次数']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          boundaryGap: false,
          data: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00']
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '交易金额 (USDC)'
        },
        {
          type: 'value',
          name: '交易次数'
        }
      ],
      series: [
        {
          name: '交易金额',
          type: 'line',
          stack: 'Total',
          areaStyle: {},
          emphasis: {
            focus: 'series'
          },
          data: [1200, 1320, 1010, 1340, 900, 2300, 2100, 2500]
        },
        {
          name: '交易次数',
          type: 'line',
          yAxisIndex: 1,
          emphasis: {
            focus: 'series'
          },
          data: [120, 132, 101, 134, 90, 230, 210, 250]
        }
      ]
    }
    
    transactionChart.setOption(option)
    
    // 响应式
    window.addEventListener('resize', () => {
      transactionChart?.resize()
    })
  }
}

// 初始化风险等级分布图表
const initRiskChart = () => {
  const chartDom = document.getElementById('riskChart')
  if (chartDom) {
    riskChart = echarts.init(chartDom)
    
    const option = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        top: '5%',
        left: 'center'
      },
      series: [
        {
          name: '风险等级',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: '18',
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: 85, name: '低风险', itemStyle: { color: '#52c41a' } },
            { value: 10, name: '中风险', itemStyle: { color: '#faad14' } },
            { value: 5, name: '高风险', itemStyle: { color: '#f5222d' } }
          ]
        }
      ]
    }
    
    riskChart.setOption(option)
    
    // 添加点击事件
    riskChart.on('click', (params: any) => {
      highlightedRiskLevel.value = params.data.name === '低风险' ? 'low' : params.data.name === '中风险' ? 'medium' : 'high'
    })
    
    // 响应式
    window.addEventListener('resize', () => {
      riskChart?.resize()
    })
  }
}

// 初始化趋势图表
const initTrendCharts = () => {
  // 活跃沙盒数趋势
  if (activeSandboxesTrend.value) {
    activeSandboxesTrendChart = echarts.init(activeSandboxesTrend.value)
    activeSandboxesTrendChart.setOption({
      xAxis: {
        type: 'category',
        data: ['1h', '2h', '3h', '4h', '5h', '6h'],
        axisLabel: {
          show: false
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          show: false
        }
      },
      series: [{
        data: [145, 148, 150, 152, 154, 156],
        type: 'line',
        smooth: true,
        areaStyle: {
          color: 'rgba(102, 126, 234, 0.1)'
        },
        lineStyle: {
          color: '#667eea'
        }
      }]
    })
  }
  
  // 今日交易总额趋势
  if (totalTransactionsTrend.value) {
    totalTransactionsTrendChart = echarts.init(totalTransactionsTrend.value)
    totalTransactionsTrendChart.setOption({
      xAxis: {
        type: 'category',
        data: ['1h', '2h', '3h', '4h', '5h', '6h'],
        axisLabel: {
          show: false
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          show: false
        }
      },
      series: [{
        data: [11000, 11500, 11800, 12000, 12300, 12500],
        type: 'line',
        smooth: true,
        areaStyle: {
          color: 'rgba(102, 126, 234, 0.1)'
        },
        lineStyle: {
          color: '#667eea'
        }
      }]
    })
  }
  
  // 异常请求数趋势
  if (abnormalRequestsTrend.value) {
    abnormalRequestsTrendChart = echarts.init(abnormalRequestsTrend.value)
    abnormalRequestsTrendChart.setOption({
      xAxis: {
        type: 'category',
        data: ['1h', '2h', '3h', '4h', '5h', '6h'],
        axisLabel: {
          show: false
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          show: false
        }
      },
      series: [{
        data: [12, 10, 9, 8, 8, 8],
        type: 'line',
        smooth: true,
        areaStyle: {
          color: 'rgba(255, 71, 87, 0.1)'
        },
        lineStyle: {
          color: '#ff4757'
        }
      }]
    })
  }
}

// 趋势下钻
const drillDown = (metric: string) => {
  activeMetric.value = metric
  
  // 模拟数据过滤
  if (metric === 'abnormalRequests') {
    // 切换到异常请求时间分布图
    if (transactionChart) {
      transactionChart.setOption({
        legend: {
          data: ['异常请求数']
        },
        yAxis: [
          {
            type: 'value',
            name: '异常请求数'
          }
        ],
        series: [
          {
            name: '异常请求数',
            type: 'line',
            stack: 'Total',
            areaStyle: {},
            emphasis: {
              focus: 'series'
            },
            data: [5, 8, 12, 10, 7, 5, 3, 2]
          }
        ]
      })
    }
  } else {
    // 恢复默认交易趋势图
    if (transactionChart) {
      transactionChart.setOption({
        legend: {
          data: ['交易金额', '交易次数']
        },
        yAxis: [
          {
            type: 'value',
            name: '交易金额 (USDC)'
          },
          {
            type: 'value',
            name: '交易次数'
          }
        ],
        series: [
          {
            name: '交易金额',
            type: 'line',
            stack: 'Total',
            areaStyle: {},
            emphasis: {
              focus: 'series'
            },
            data: [1200, 1320, 1010, 1340, 900, 2300, 2100, 2500]
          },
          {
            name: '交易次数',
            type: 'line',
            yAxisIndex: 1,
            emphasis: {
              focus: 'series'
            },
            data: [120, 132, 101, 134, 90, 230, 210, 250]
          }
        ]
      })
    }
  }
}

// 查询历史数据
const searchHistory = () => {
  // 模拟查询操作
  console.log('查询历史数据', {
    dateFrom: dateFrom.value,
    dateTo: dateTo.value,
    sandboxId: sandboxId.value,
    riskType: riskType.value
  })
  // 实际项目中这里会调用API获取数据
}
</script>

<style scoped>
.monitor {
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  margin-bottom: 0.5rem;
  color: #333;
}

.function-description {
  margin-bottom: 2rem;
  color: #666;
  font-size: 1.1rem;
  line-height: 1.5;
}

.dashboard {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.metric-card {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  transition: transform 0.3s;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.metric-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.metric-card.highlighted {
  background: rgba(102, 126, 234, 0.05);
  border: 1px solid #667eea;
}

.trend-chart {
  height: 80px;
  margin-top: 1rem;
  border-top: 1px solid #eee;
  padding-top: 1rem;
}

.metric-card h3 {
  margin-bottom: 1rem;
  color: #666;
  font-size: 1rem;
}

.metric-value {
  font-size: 2rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 0.5rem;
}

.metric-trend {
  font-size: 0.9rem;
}

.trend-up {
  color: #28a745;
  font-weight: bold;
}

.trend-down {
  color: #dc3545;
  font-weight: bold;
}

.risk-distribution {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.risk-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.risk-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.risk-dot.low {
  background: #28a745;
}

.risk-dot.medium {
  background: #ffc107;
}

.risk-dot.high {
  background: #dc3545;
}

.charts-row {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-container {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  flex: 1;
}

.chart-container h3 {
  margin-bottom: 1rem;
  color: #333;
}

.alert {
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  animation: pulse 2s infinite;
}

.alert-danger {
  border-left: 4px solid #dc3545;
}

.alert-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.alert-header h3 {
  color: #721c24;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #721c24;
}

.alert-content p {
  margin: 0.5rem 0;
  color: #721c24;
}

.history-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.history-section h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.search-filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-group label {
  color: #666;
  font-weight: bold;
}

.filter-group input,
.filter-group select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s;
}

.btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.history-table {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #eee;
}

th {
  background: #f8f9fa;
  font-weight: bold;
  color: #333;
}

tr:hover {
  background: #f8f9fa;
}

.tr.highlighted {
  background: rgba(102, 126, 234, 0.1);
  border-left: 4px solid #667eea;
}

.tr.dimmed {
  opacity: 0.5;
}

td.success {
  color: #28a745;
  font-weight: bold;
}

td.failed {
  color: #dc3545;
  font-weight: bold;
}

.risk-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: bold;
}

.risk-badge.low {
  background: #d4edda;
  color: #155724;
}

.risk-badge.medium {
  background: #fff3cd;
  color: #856404;
}

.risk-badge.high {
  background: #f8d7da;
  color: #721c24;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(220, 53, 69, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(220, 53, 69, 0);
  }
}
</style>