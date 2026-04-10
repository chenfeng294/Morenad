<template>
  <div class="workbench">
    <h1>开发者工作台</h1>
    <p class="function-description">为开发者提供一站式管理界面，包括沙盒管理、交易记录、任务管理和账户设置</p>
    
    <!-- 仪表盘 -->
    <div class="dashboard">
      <div class="metrics-grid">
        <div class="metric-card" @click="scrollToSection('sandbox-management')">
          <h3>我的沙盒数</h3>
          <div class="metric-value">{{ sandboxCount }}</div>
          <div class="metric-trend">
            <span class="trend-up">↑ +2</span>
          </div>
        </div>
        <div class="metric-card" @click="scrollToSection('transaction-history')">
          <h3>今日交易额</h3>
          <div class="metric-value">{{ todayTransactions }} USDC</div>
          <div class="metric-trend">
            <span class="trend-up">↑ +12%</span>
          </div>
        </div>
        <div class="metric-card" @click="scrollToSection('task-management')">
          <h3>完成任务数</h3>
          <div class="metric-value">{{ completedTasks }}</div>
          <div class="metric-trend">
            <span class="trend-up">↑ +1</span>
          </div>
        </div>
        <div class="metric-card">
          <h3>累计奖励</h3>
          <div class="metric-value">{{ totalRewards }} USDC</div>
          <div class="metric-trend">
            <span class="trend-up">↑ +100</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 沙盒管理 -->
    <div id="sandbox-management" class="section">
      <h2>沙盒管理</h2>
      <div class="sandbox-list">
        <div 
          v-for="sandbox in sandboxes" 
          :key="sandbox.id"
          class="sandbox-card"
        >
          <div class="sandbox-header">
            <h3>{{ sandbox.name }}</h3>
            <span class="status" :class="sandbox.status">
              {{ statusText[sandbox.status] }}
            </span>
          </div>
          <div class="sandbox-metrics">
            <div class="metric">
              <span class="label">剩余资金</span>
              <span class="value">{{ sandbox.balance }} USDC</span>
            </div>
            <div class="metric">
              <span class="label">已调用次数</span>
              <span class="value">{{ sandbox.calls }}</span>
            </div>
          </div>
          <div class="sandbox-actions">
            <button class="btn outline" @click="viewSandboxLogs(sandbox)">
              查看日志
            </button>
            <button class="btn secondary" @click="rechargeSandbox(sandbox)">
              充值
            </button>
            <button class="btn secondary" @click="withdrawFromSandbox(sandbox)">
              提现
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 交易记录 -->
    <div id="transaction-history" class="section">
      <h2>交易记录</h2>
      <div class="search-filters">
        <div class="filter-group">
          <label>时间：</label>
          <select v-model="transactionFilter.time">
            <option value="all">全部</option>
            <option value="today">今日</option>
            <option value="week">本周</option>
            <option value="month">本月</option>
          </select>
        </div>
        <div class="filter-group">
          <label>状态：</label>
          <select v-model="transactionFilter.status">
            <option value="all">全部</option>
            <option value="success">成功</option>
            <option value="failed">失败</option>
          </select>
        </div>
        <div class="filter-group">
          <label>金额范围：</label>
          <input type="number" v-model.number="transactionFilter.minAmount" placeholder="最小" />
          <span>-</span>
          <input type="number" v-model.number="transactionFilter.maxAmount" placeholder="最大" />
        </div>
        <button class="btn primary" @click="filterTransactions">
          筛选
        </button>
      </div>
      <div class="transactions-table">
        <table>
          <thead>
            <tr>
              <th>交易时间</th>
              <th>交易哈希</th>
              <th>金额</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="transaction in filteredTransactions" :key="transaction.id">
              <td>{{ transaction.time }}</td>
              <td>
                <a href="#" @click.prevent="viewTransactionDetail(transaction)" class="hash-link">
                  {{ transaction.hash.substring(0, 10) }}...
                </a>
              </td>
              <td>{{ transaction.amount }} USDC</td>
              <td :class="transaction.status">{{ transaction.status === 'success' ? '成功' : '失败' }}</td>
              <td>
                <button class="btn outline" @click="viewTransactionDetail(transaction)">
                  查看详情
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- 任务管理 -->
    <div id="task-management" class="section">
      <h2>任务管理</h2>
      <div class="tasks-table">
        <table>
          <thead>
            <tr>
              <th>任务名称</th>
              <th>奖励</th>
              <th>状态</th>
              <th>进度</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="task in tasks" :key="task.id">
              <td>{{ task.title }}</td>
              <td>{{ task.reward }} USDC</td>
              <td :class="task.status">{{ task.status === 'in_progress' ? '进行中' : task.status === 'completed' ? '已完成' : '待开始' }}</td>
              <td>
                <div class="progress-bar">
                  <div class="progress" :style="{ width: task.progress + '%' }"></div>
                </div>
              </td>
              <td>
                <button class="btn outline" @click="viewTaskDetail(task)">
                  查看进度
                </button>
                <button 
                  v-if="task.status === 'completed' && !task.rewardClaimed"
                  class="btn primary"
                  @click="claimTaskReward(task)"
                >
                  领取奖励
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- 账户设置 -->
    <div class="section">
      <h2>账户设置</h2>
      <div class="settings-grid">
        <div class="setting-item">
          <h3>修改密码</h3>
          <div class="setting-content">
            <input type="password" placeholder="当前密码" />
            <input type="password" placeholder="新密码" />
            <input type="password" placeholder="确认新密码" />
            <button class="btn primary">保存</button>
          </div>
        </div>
        <div class="setting-item">
          <h3>绑定邮箱</h3>
          <div class="setting-content">
            <input type="email" placeholder="输入邮箱地址" />
            <button class="btn primary">绑定</button>
          </div>
        </div>
        <div class="setting-item">
          <h3>设置支付密码</h3>
          <div class="setting-content">
            <input type="password" placeholder="设置支付密码" />
            <input type="password" placeholder="确认支付密码" />
            <button class="btn primary">保存</button>
          </div>
        </div>
        <div class="setting-item">
          <h3>API密钥管理</h3>
          <div class="setting-content">
            <div class="api-key">
              <span class="key-display">{{ apiKey }}</span>
              <button class="btn secondary" @click="generateNewApiKey">
                生成新密钥
              </button>
            </div>
            <p class="api-key-note">密钥仅在生成时可见，请妥善保存</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 交易详情弹窗 -->
    <div v-if="showTransactionDetail" class="modal">
      <div class="modal-content">
        <h3>交易详情</h3>
        <div class="transaction-detail">
          <div class="detail-item">
            <span class="label">交易哈希：</span>
            <span class="value">{{ selectedTransaction?.hash }}</span>
          </div>
          <div class="detail-item">
            <span class="label">交易时间：</span>
            <span class="value">{{ selectedTransaction?.time }}</span>
          </div>
          <div class="detail-item">
            <span class="label">金额：</span>
            <span class="value">{{ selectedTransaction?.amount }} USDC</span>
          </div>
          <div class="detail-item">
            <span class="label">状态：</span>
            <span class="value">{{ selectedTransaction?.status === 'success' ? '成功' : '失败' }}</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn secondary" @click="showTransactionDetail = false">
            关闭
          </button>
        </div>
      </div>
    </div>
    
    <!-- 沙盒日志弹窗 -->
    <div v-if="showSandboxLogs" class="modal">
      <div class="modal-content">
        <h3>{{ selectedSandbox?.name }} - 操作日志</h3>
        <div class="logs-content">
          <div 
            v-for="log in sandboxLogs" 
            :key="log.id"
            class="log-item"
          >
            <span class="log-time">{{ log.time }}</span>
            <span class="log-content">{{ log.content }}</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn secondary" @click="showSandboxLogs = false">
            关闭
          </button>
          <button class="btn primary" @click="exportSandboxLogs">
            导出日志
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// 仪表盘数据
const sandboxCount = ref(5)
const todayTransactions = ref(125)
const completedTasks = ref(12)
const totalRewards = ref(1250)

// 状态文本
const statusText: Record<string, string> = {
  running: '运行中',
  paused: '已暂停',
  terminated: '已终止'
}

// 沙盒数据
const sandboxes = ref([
  {
    id: 1,
    name: 'GPT-4试用沙盒',
    balance: 0.8,
    calls: 2,
    status: 'running'
  },
  {
    id: 2,
    name: '图像生成沙盒',
    balance: 50,
    calls: 15,
    status: 'paused'
  },
  {
    id: 3,
    name: '数据查询沙盒',
    balance: 100,
    calls: 5,
    status: 'running'
  }
])

// 交易数据
const transactions = ref([
  {
    id: 1,
    time: '2026-04-12 10:00:00',
    hash: '0x1234567890abcdef1234567890abcdef12345678',
    amount: 0.5,
    status: 'success'
  },
  {
    id: 2,
    time: '2026-04-12 10:05:00',
    hash: '0x9876543210fedcba9876543210fedcba98765432',
    amount: 1.2,
    status: 'success'
  },
  {
    id: 3,
    time: '2026-04-12 10:10:00',
    hash: '0xabcdef1234567890abcdef1234567890abcdef12',
    amount: 0.1,
    status: 'success'
  }
])

// 交易筛选
const transactionFilter = ref({
  time: 'all',
  status: 'all',
  minAmount: null,
  maxAmount: null
})

// 任务数据
const tasks = ref([
  {
    id: 1,
    title: '开发一个调用GPT-4的Agent',
    reward: 100,
    status: 'completed',
    progress: 100,
    rewardClaimed: false
  },
  {
    id: 2,
    title: '每日调用API 10次',
    reward: 1,
    status: 'completed',
    progress: 100,
    rewardClaimed: true
  },
  {
    id: 3,
    title: '创建智能合约沙盒',
    reward: 5,
    status: 'in_progress',
    progress: 50,
    rewardClaimed: false
  }
])

// API密钥
const apiKey = ref('sk_1234567890abcdef1234567890abcdef')

// 状态管理
const showTransactionDetail = ref(false)
const selectedTransaction = ref<any>(null)
const showSandboxLogs = ref(false)
const selectedSandbox = ref<any>(null)
const sandboxLogs = ref([
  {
    id: 1,
    time: '2026-04-12 10:00:00',
    content: '沙盒创建成功'
  },
  {
    id: 2,
    time: '2026-04-12 10:05:00',
    content: '调用GPT-4 API，消耗0.5 USDC'
  },
  {
    id: 3,
    time: '2026-04-12 10:10:00',
    content: '调用GPT-4 API，消耗0.5 USDC'
  }
])

// 筛选交易
const filteredTransactions = computed(() => {
  let filtered = [...transactions.value]
  
  if (transactionFilter.value.time === 'today') {
    const today = new Date().toISOString().split('T')[0]
    filtered = filtered.filter(t => t.time.includes(today))
  }
  
  if (transactionFilter.value.status !== 'all') {
    filtered = filtered.filter(t => t.status === transactionFilter.value.status)
  }
  
  if (transactionFilter.value.minAmount !== null) {
    filtered = filtered.filter(t => t.amount >= transactionFilter.value.minAmount!)
  }
  
  if (transactionFilter.value.maxAmount !== null) {
    filtered = filtered.filter(t => t.amount <= transactionFilter.value.maxAmount!)
  }
  
  return filtered
})

// 滚动到指定 section
const scrollToSection = (sectionId: string) => {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  }
}

// 查看交易详情
const viewTransactionDetail = (transaction: any) => {
  selectedTransaction.value = transaction
  showTransactionDetail.value = true
}

// 查看沙盒日志
const viewSandboxLogs = (sandbox: any) => {
  selectedSandbox.value = sandbox
  showSandboxLogs.value = true
}

// 导出沙盒日志
const exportSandboxLogs = () => {
  alert('日志已导出为CSV文件')
}

// 充值沙盒
const rechargeSandbox = (sandbox: any) => {
  const amount = prompt('请输入充值金额（USDC）：')
  if (amount) {
    sandbox.balance += parseFloat(amount)
    alert(`已为沙盒 ${sandbox.name} 充值 ${amount} USDC`)
  }
}

// 从沙盒提现
const withdrawFromSandbox = (sandbox: any) => {
  const amount = prompt('请输入提现金额（USDC）：')
  if (amount) {
    const withdrawAmount = parseFloat(amount)
    if (withdrawAmount <= sandbox.balance) {
      sandbox.balance -= withdrawAmount
      alert(`已从沙盒 ${sandbox.name} 提现 ${amount} USDC`)
    } else {
      alert('余额不足')
    }
  }
}

// 查看任务详情
const viewTaskDetail = (task: any) => {
  // 这里可以跳转到任务详情页或显示详情弹窗
  console.log('查看任务详情:', task)
}

// 领取任务奖励
const claimTaskReward = (task: any) => {
  task.rewardClaimed = true
  totalRewards.value += task.reward
  alert(`已领取任务奖励 ${task.reward} USDC`)
}

// 生成新API密钥
const generateNewApiKey = () => {
  // 模拟生成新密钥
  apiKey.value = 'sk_' + Math.random().toString(16).substring(2, 34)
  alert('新API密钥已生成，请妥善保存')
}

// 筛选交易
const filterTransactions = () => {
  // 筛选逻辑已在computed属性中实现
  console.log('筛选交易:', transactionFilter.value)
}
</script>

<style scoped>
.workbench {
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
}

.metric-card {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.3s;
}

.metric-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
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

.section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
}

.section h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.sandbox-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.sandbox-card {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  transition: transform 0.3s;
}

.sandbox-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.sandbox-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.sandbox-header h3 {
  color: #333;
  margin: 0;
}

.status {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: bold;
}

.status.running {
  background: #d4edda;
  color: #155724;
}

.status.paused {
  background: #fff3cd;
  color: #856404;
}

.status.terminated {
  background: #e2e3e5;
  color: #383d41;
}

.sandbox-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.metric {
  display: flex;
  flex-direction: column;
}

.metric .label {
  font-size: 0.8rem;
  color: #999;
  margin-bottom: 0.25rem;
}

.metric .value {
  font-weight: bold;
  color: #333;
}

.sandbox-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.sandbox-actions .btn {
  flex: 1;
  min-width: 80px;
  padding: 0.5rem;
  font-size: 0.8rem;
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

.btn.secondary {
  background: white;
  color: #667eea;
  border: 1px solid #667eea;
}

.btn.outline {
  background: white;
  color: #333;
  border: 1px solid #ddd;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.transactions-table,
.tasks-table {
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

.hash-link {
  color: #667eea;
  text-decoration: none;
  font-weight: bold;
}

.hash-link:hover {
  text-decoration: underline;
}

td.success {
  color: #28a745;
  font-weight: bold;
}

td.failed {
  color: #dc3545;
  font-weight: bold;
}

td.in_progress {
  color: #ffc107;
  font-weight: bold;
}

td.completed {
  color: #28a745;
  font-weight: bold;
}

td.pending {
  color: #6c757d;
  font-weight: bold;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #eee;
  border-radius: 4px;
  overflow: hidden;
}

.progress {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
  transition: width 0.3s;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.setting-item {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
}

.setting-item h3 {
  margin-bottom: 1rem;
  color: #333;
}

.setting-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.setting-content input {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.api-key {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.key-display {
  flex: 1;
  background: #e9ecef;
  padding: 0.75rem;
  border-radius: 4px;
  font-family: monospace;
  word-break: break-all;
}

.api-key-note {
  font-size: 0.8rem;
  color: #666;
  margin: 0;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.modal-content h3 {
  margin-bottom: 1.5rem;
  color: #333;
}

.transaction-detail,
.logs-content {
  margin-bottom: 2rem;
}

.detail-item {
  display: flex;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
}

.detail-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.detail-item .label {
  width: 120px;
  color: #666;
  font-weight: bold;
}

.detail-item .value {
  flex: 1;
  color: #333;
  word-break: break-all;
}

.log-item {
  display: flex;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
}

.log-time {
  width: 150px;
  color: #666;
  font-size: 0.9rem;
}

.log-content {
  flex: 1;
  color: #333;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}
</style>