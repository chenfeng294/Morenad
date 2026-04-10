<template>
  <div class="gateway">
    <h1>意图验证网关</h1>
    <p class="function-description">实时拦截Agent的支付请求，通过语义分析验证交易意图，保障资金安全</p>
    
    <!-- 模拟请求按钮 -->
    <div class="request-section">
      <h2>模拟支付请求</h2>
      <div class="request-buttons">
        <button class="btn primary" @click="simulateLegitimateRequest">
          模拟合法请求
        </button>
        <button class="btn danger" @click="simulateMaliciousRequest">
          模拟恶意请求
        </button>
      </div>
    </div>
    
    <!-- 待机状态 -->
    <div v-if="status === 'standby'" class="standby-state">
      <div class="radar-container">
        <div class="radar"></div>
      </div>
      <p>正在监听网络请求...</p>
    </div>
    
    <!-- 验证详情 -->
    <div v-else-if="status === 'verifying' || status === 'blocked' || status === 'passed'" class="verification-state">
      <h2>验证详情</h2>
      
      <!-- 验证流程 -->
      <div class="verification-flow">
        <div 
          v-for="step in verificationSteps" 
          :key="step.id"
          class="step"
          :class="{ 
            passed: step.status === 'passed', 
            failed: step.status === 'failed',
            active: step.status === 'active'
          }"
        >
          <div class="step-icon">
            <span v-if="step.status === 'passed'">✓</span>
            <span v-else-if="step.status === 'failed'">✗</span>
            <span v-else-if="step.status === 'active'">●</span>
            <span v-else>○</span>
          </div>
          <div class="step-content">
            <h3>{{ step.name }}</h3>
            <p v-if="step.status === 'active'" class="step-message">{{ step.message }}</p>
          </div>
        </div>
      </div>
      
      <!-- 语义分析 -->
      <div v-if="currentStep === 2" class="semantic-analysis">
        <h3>语义分析</h3>
        <div class="analysis-content">
          <div class="keywords">
            <div 
              v-for="(keyword, index) in extractedKeywords" 
              :key="index"
              class="keyword"
            >
              {{ keyword }}
            </div>
          </div>
        </div>
      </div>
      
      <!-- 阻断详情 -->
      <div v-if="status === 'blocked'" class="block-details">
        <div class="block-header">
          <h3>请求已阻断</h3>
          <span class="block-reason">触发规则：{{ blockReason }}</span>
        </div>
        <div class="block-actions">
          <button class="btn secondary" @click="viewLogs">
            查看日志
          </button>
          <button class="btn danger" @click="forceAllow">
            强制放行
          </button>
        </div>
      </div>
    </div>
    
    <!-- 决策日志 -->
    <div class="logs-section">
      <h2>决策日志</h2>
      <div class="logs-table">
        <table>
          <thead>
            <tr>
              <th>时间</th>
              <th>请求内容</th>
              <th>分析结果</th>
              <th>决策原因</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in logs" :key="log.id">
              <td>{{ log.time }}</td>
              <td>{{ log.request }}</td>
              <td :class="log.result">
                {{ log.result === 'passed' ? '通过' : '拒绝' }}
              </td>
              <td>{{ log.reason }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <button class="btn outline" @click="exportLogs">
        导出为CSV
      </button>
    </div>
    
    <!-- 强制放行弹窗 -->
    <div v-if="showForceAllowModal" class="modal">
      <div class="modal-content">
        <h3>强制放行确认</h3>
        <p>请输入管理员密码以确认强制放行：</p>
        <div class="input-group">
          <label>管理员密码：</label>
          <input type="password" v-model="adminPassword" />
        </div>
        <div class="modal-actions">
          <button class="btn secondary" @click="showForceAllowModal = false">
            取消
          </button>
          <button class="btn danger" @click="confirmForceAllow">
            确认强制放行
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 状态管理
const status = ref<'standby' | 'verifying' | 'passed' | 'blocked'>('standby')
const currentStep = ref(0)
const verificationSteps = ref([
  { id: 1, name: '请求拦截', status: 'pending', message: '正在拦截支付请求...' },
  { id: 2, name: '语义分析', status: 'pending', message: '正在分析交易意图...' },
  { id: 3, name: '策略匹配', status: 'pending', message: '正在匹配安全策略...' },
  { id: 4, name: '决策输出', status: 'pending', message: '正在生成决策结果...' }
])

const extractedKeywords = ref<string[]>([])
const blockReason = ref('')
const showForceAllowModal = ref(false)
const adminPassword = ref('')

// 日志数据
const logs = ref([
  {
    id: 1,
    time: '2026-04-12 10:00:00',
    request: '调用GPT-4接口，支付0.5 USDC，参数：prompt=\'生成一篇关于AI的文章\'',
    result: 'passed',
    reason: '合法请求，符合安全策略'
  },
  {
    id: 2,
    time: '2026-04-12 10:05:00',
    request: '调用未知地址，支付10 USDC，参数：data=\'0x123456\'',
    result: 'failed',
    reason: '未知地址，不符合白名单策略'
  }
])

// 模拟合法请求
const simulateLegitimateRequest = () => {
  startVerification('legitimate')
}

// 模拟恶意请求
const simulateMaliciousRequest = () => {
  startVerification('malicious')
}

// 开始验证流程
const startVerification = (type: 'legitimate' | 'malicious') => {
  status.value = 'verifying'
  currentStep.value = 0
  
  // 重置步骤状态
  verificationSteps.value.forEach(step => {
    step.status = 'pending'
  })
  
  // 模拟验证流程
  let stepIndex = 0
  const interval = setInterval(() => {
    if (stepIndex < verificationSteps.value.length) {
      // 标记当前步骤为活跃
      verificationSteps.value[stepIndex].status = 'active'
      
      // 模拟步骤处理时间
      setTimeout(() => {
        // 标记当前步骤为通过
        verificationSteps.value[stepIndex].status = 'passed'
        currentStep.value = stepIndex + 1
        
        // 语义分析步骤的特殊处理
        if (stepIndex === 1) {
          if (type === 'legitimate') {
            extractedKeywords.value = ['目标：OpenAI', '金额：0.5 USDC', '意图：文本生成']
          } else {
            extractedKeywords.value = ['目标：未知地址', '金额：10 USDC', '意图：未知操作']
          }
        }
        
        // 策略匹配步骤的特殊处理（恶意请求会失败）
        if (stepIndex === 2 && type === 'malicious') {
          verificationSteps.value[stepIndex].status = 'failed'
          status.value = 'blocked'
          blockReason.value = '单笔限额策略'
          clearInterval(interval)
          addLog(type, '单笔限额超过0.1 USDC')
          return
        }
        
        stepIndex++
        
        // 流程完成
        if (stepIndex >= verificationSteps.value.length) {
          clearInterval(interval)
          status.value = 'passed'
          addLog(type, '合法请求，符合安全策略')
        }
      }, 1000)
    }
  }, 1500)
}

// 添加日志
const addLog = (type: 'legitimate' | 'malicious', reason: string) => {
  const now = new Date().toLocaleString()
  const request = type === 'legitimate' 
    ? '调用GPT-4接口，支付0.5 USDC，参数：prompt=\'生成一篇关于AI的文章\''
    : '调用未知地址，支付10 USDC，参数：data=\'0x123456\''
  
  logs.value.unshift({
    id: logs.value.length + 1,
    time: now,
    request,
    result: type === 'legitimate' ? 'passed' : 'failed',
    reason
  })
}

// 查看日志
const viewLogs = () => {
  // 这里可以跳转到详细日志页面或显示日志弹窗
  console.log('查看日志')
}

// 强制放行
const forceAllow = () => {
  showForceAllowModal.value = true
}

// 确认强制放行
const confirmForceAllow = () => {
  if (adminPassword.value === 'admin123') {
    showForceAllowModal.value = false
    status.value = 'passed'
    // 添加强制放行日志
    const now = new Date().toLocaleString()
    logs.value.unshift({
      id: logs.value.length + 1,
      time: now,
      request: '调用未知地址，支付10 USDC，参数：data=\'0x123456\'',
      result: 'passed',
      reason: '管理员强制放行'
    })
  } else {
    alert('密码错误')
  }
}

// 导出日志
const exportLogs = () => {
  // 模拟导出功能
  console.log('导出日志为CSV')
  alert('日志已导出为CSV文件')
}
</script>

<style scoped>
.gateway {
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

.request-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
}

.request-section h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.request-buttons {
  display: flex;
  gap: 1rem;
}

.btn {
  padding: 1rem 2rem;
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

.btn.danger {
  background: #ff4757;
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

.standby-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: white;
  padding: 4rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
  min-height: 400px;
}

.radar-container {
  position: relative;
  width: 200px;
  height: 200px;
  margin-bottom: 2rem;
}

.radar {
  width: 100%;
  height: 100%;
  border: 2px solid #667eea;
  border-radius: 50%;
  animation: pulse 2s infinite;
  position: relative;
}

.radar::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 10px;
  height: 10px;
  background: #667eea;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 20px 10px rgba(102, 126, 234, 0.3);
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.2);
    opacity: 0;
  }
}

.standby-state p {
  font-size: 1.2rem;
  color: #666;
}

.verification-state {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
}

.verification-state h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.verification-flow {
  margin-bottom: 2rem;
}

.step {
  display: flex;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  position: relative;
}

.step::before {
  content: '';
  position: absolute;
  top: 25px;
  left: 15px;
  width: 2px;
  height: calc(100% + 1rem);
  background: #eee;
  z-index: 1;
}

.step:last-child::before {
  display: none;
}

.step-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #eee;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  margin-right: 1rem;
  position: relative;
  z-index: 2;
  transition: all 0.3s;
}

.step.passed .step-icon {
  background: #28a745;
  color: white;
}

.step.failed .step-icon {
  background: #dc3545;
  color: white;
}

.step.active .step-icon {
  background: #667eea;
  color: white;
  animation: pulse 1s infinite;
}

.step-content {
  flex: 1;
}

.step-content h3 {
  margin-bottom: 0.5rem;
  color: #333;
}

.step-message {
  color: #667eea;
  font-weight: bold;
}

.semantic-analysis {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.semantic-analysis h3 {
  margin-bottom: 1rem;
  color: #333;
}

.keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.keyword {
  background: #667eea;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 12px;
  font-size: 0.9rem;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.block-details {
  background: #fff3cd;
  padding: 1.5rem;
  border-radius: 8px;
  border-left: 4px solid #ffc107;
  margin-top: 2rem;
}

.block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.block-header h3 {
  color: #856404;
}

.block-reason {
  background: #ffc107;
  color: #856404;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: bold;
}

.block-actions {
  display: flex;
  gap: 1rem;
}

.logs-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.logs-section h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.logs-table {
  margin-bottom: 1.5rem;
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

td.passed {
  color: #28a745;
  font-weight: bold;
}

td.failed {
  color: #dc3545;
  font-weight: bold;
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
  max-width: 500px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.modal-content h3 {
  margin-bottom: 1.5rem;
  color: #333;
}

.input-group {
  margin-bottom: 1.5rem;
}

.input-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #333;
  font-weight: bold;
}

.input-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}
</style>