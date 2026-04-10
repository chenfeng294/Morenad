<template>
  <div class="settlement">
    <h1>原子结算引擎</h1>
    <p class="function-description">执行支付交易，确保资金转移的原子性，提供交易状态追踪和错误处理</p>
    
    <!-- 结算流程 -->
    <div class="settlement-flow">
      <h2>结算流程</h2>
      <div class="flow-steps">
        <div 
          v-for="step in settlementSteps" 
          :key="step.id"
          class="step"
          :class="{ 
            success: step.status === 'success', 
            failed: step.status === 'failed',
            active: step.status === 'active'
          }"
        >
          <div class="step-icon">
            <span v-if="step.status === 'success'">✓</span>
            <span v-else-if="step.status === 'failed'">✗</span>
            <span v-else-if="step.status === 'active'">●</span>
            <span v-else>○</span>
          </div>
          <div class="step-content">
            <h3>{{ step.name }}</h3>
            <p v-if="step.status === 'active'" class="step-message">{{ step.message }}</p>
            <p v-if="step.status === 'success'" class="step-message success">✓ {{ step.successMessage }}</p>
            <p v-if="step.status === 'failed'" class="step-message failed">✗ {{ step.errorMessage }}</p>
          </div>
        </div>
      </div>
      
      <!-- 失败处理 -->
      <div v-if="hasError" class="error-section">
        <h3>交易失败</h3>
        <p class="error-message">{{ errorMessage }}</p>
        <div class="error-actions">
          <button class="btn primary" @click="retryTransaction">
            重试
          </button>
          <button class="btn secondary" @click="cancelTransaction">
            取消
          </button>
        </div>
      </div>
    </div>
    
    <!-- 交易列表 -->
    <div class="transactions-section">
      <h2>交易记录</h2>
      <div class="transactions-table">
        <table>
          <thead>
            <tr>
              <th>交易哈希</th>
              <th>发送方</th>
              <th>接收方</th>
              <th>金额</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="transaction in transactions" :key="transaction.id">
              <td>
                <a href="#" @click.prevent="viewTransaction(transaction)" class="hash-link">
                  {{ transaction.hash.substring(0, 10) }}...
                </a>
              </td>
              <td>{{ transaction.sender }}</td>
              <td>{{ transaction.receiver }}</td>
              <td>{{ transaction.amount }} USDC</td>
              <td :class="transaction.status">{{ transaction.status === 'success' ? '成功' : transaction.status === 'failed' ? '失败' : '处理中' }}</td>
              <td>
                <button class="btn outline" @click="viewTransaction(transaction)">
                  查看详情
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- 交易详情抽屉 -->
    <div v-if="showTransactionDetail" class="drawer">
      <div class="drawer-content">
        <div class="drawer-header">
          <h3>交易详情</h3>
          <button class="close-btn" @click="showTransactionDetail = false">×</button>
        </div>
        <div class="transaction-details">
          <div class="detail-item">
            <span class="label">交易哈希：</span>
            <span class="value">{{ selectedTransaction?.hash }}</span>
            <button class="copy-btn" @click="copyHash">复制</button>
          </div>
          <div class="detail-item">
            <span class="label">发送方：</span>
            <span class="value">{{ selectedTransaction?.sender }}</span>
          </div>
          <div class="detail-item">
            <span class="label">接收方：</span>
            <span class="value">{{ selectedTransaction?.receiver }}</span>
          </div>
          <div class="detail-item">
            <span class="label">金额：</span>
            <span class="value">{{ selectedTransaction?.amount }} USDC</span>
          </div>
          <div class="detail-item">
            <span class="label">Gas费：</span>
            <span class="value">{{ selectedTransaction?.gasFee }} Gwei</span>
          </div>
          <div class="detail-item">
            <span class="label">区块高度：</span>
            <span class="value">{{ selectedTransaction?.blockHeight }}</span>
          </div>
          <div class="detail-item">
            <span class="label">交易时间：</span>
            <span class="value">{{ selectedTransaction?.time }}</span>
          </div>
        </div>
        <div class="drawer-actions">
          <a href="#" class="btn primary" @click.prevent="viewInExplorer">
            查看区块链浏览器
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 结算步骤
const settlementSteps = ref([
  {
    id: 1,
    name: '交易打包',
    status: 'pending',
    message: '正在打包交易数据...',
    successMessage: '交易打包成功',
    errorMessage: '交易打包失败'
  },
  {
    id: 2,
    name: '链上提交',
    status: 'pending',
    message: '正在提交到区块链网络...',
    successMessage: '链上提交成功',
    errorMessage: '链上提交失败'
  },
  {
    id: 3,
    name: '状态确认',
    status: 'pending',
    message: '等待区块确认... (1/12)',
    successMessage: '状态确认成功',
    errorMessage: '状态确认失败'
  },
  {
    id: 4,
    name: '资金划转',
    status: 'pending',
    message: '正在执行资金划转...',
    successMessage: '资金划转成功',
    errorMessage: '资金划转失败'
  }
])

// 错误状态
const hasError = ref(false)
const errorMessage = ref('')

// 交易数据
const transactions = ref([
  {
    id: 1,
    hash: '0x1234567890abcdef1234567890abcdef12345678',
    sender: '0xabcdef1234567890abcdef1234567890abcdef12',
    receiver: '0x1234567890abcdef1234567890abcdef12345678',
    amount: 0.5,
    status: 'success',
    gasFee: 21000,
    blockHeight: 12345678,
    time: '2026-04-12 10:00:00'
  },
  {
    id: 2,
    hash: '0x9876543210fedcba9876543210fedcba98765432',
    sender: '0xfedcba9876543210fedcba9876543210fedcba98',
    receiver: '0x0987654321098765432109876543210987654321',
    amount: 1.2,
    status: 'failed',
    gasFee: 21000,
    blockHeight: 12345679,
    time: '2026-04-12 10:05:00'
  },
  {
    id: 3,
    hash: '0xabcdef1234567890abcdef1234567890abcdef12',
    sender: '0x1122334455667788990011223344556677889900',
    receiver: '0x2233445566778899001122334455667788990011',
    amount: 0.1,
    status: 'processing',
    gasFee: 21000,
    blockHeight: null,
    time: '2026-04-12 10:10:00'
  }
])

// 交易详情
const showTransactionDetail = ref(false)
const selectedTransaction = ref<any>(null)

// 模拟结算流程
const startSettlement = () => {
  // 重置状态
  settlementSteps.value.forEach(step => {
    step.status = 'pending'
  })
  hasError.value = false
  
  // 模拟流程
  let stepIndex = 0
  const interval = setInterval(() => {
    if (stepIndex < settlementSteps.value.length) {
      // 标记当前步骤为活跃
      settlementSteps.value[stepIndex].status = 'active'
      
      // 模拟步骤处理时间
      setTimeout(() => {
        // 模拟失败（第三步有30%概率失败）
        if (stepIndex === 2 && Math.random() > 0.7) {
          settlementSteps.value[stepIndex].status = 'failed'
          hasError.value = true
          errorMessage.value = 'Gas Limit Exceeded'
          clearInterval(interval)
          return
        }
        
        // 标记当前步骤为成功
        settlementSteps.value[stepIndex].status = 'success'
        stepIndex++
        
        // 流程完成
        if (stepIndex >= settlementSteps.value.length) {
          clearInterval(interval)
        }
      }, stepIndex === 2 ? 3000 : 1000) // 第三步模拟区块确认时间
    }
  }, 1500)
}

// 重试交易
const retryTransaction = () => {
  startSettlement()
}

// 取消交易
const cancelTransaction = () => {
  hasError.value = false
  settlementSteps.value.forEach(step => {
    step.status = 'pending'
  })
}

// 查看交易详情
const viewTransaction = (transaction: any) => {
  selectedTransaction.value = transaction
  showTransactionDetail.value = true
}

// 复制哈希
const copyHash = () => {
  if (selectedTransaction.value) {
    navigator.clipboard.writeText(selectedTransaction.value.hash)
    alert('哈希已复制到剪贴板')
  }
}

// 查看区块链浏览器
const viewInExplorer = () => {
  // 模拟打开区块链浏览器
  console.log('打开区块链浏览器查看交易:', selectedTransaction.value?.hash)
  alert('正在打开区块链浏览器...')
}

// 初始化时启动模拟结算
startSettlement()
</script>

<style scoped>
.settlement {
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

.settlement-flow {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
}

.settlement-flow h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.flow-steps {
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

.step.success .step-icon {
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
  font-size: 0.9rem;
}

.step-message.success {
  color: #28a745;
  font-weight: bold;
}

.step-message.failed {
  color: #dc3545;
  font-weight: bold;
}

.error-section {
  background: #f8d7da;
  padding: 1.5rem;
  border-radius: 8px;
  border-left: 4px solid #dc3545;
}

.error-section h3 {
  margin-bottom: 1rem;
  color: #721c24;
}

.error-message {
  margin-bottom: 1.5rem;
  color: #721c24;
  font-weight: bold;
}

.error-actions {
  display: flex;
  gap: 1rem;
}

.transactions-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.transactions-section h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.transactions-table {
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

td.processing {
  color: #ffc107;
  font-weight: bold;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  display: inline-block;
  text-align: center;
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

.drawer {
  position: fixed;
  top: 0;
  right: 0;
  width: 100%;
  max-width: 500px;
  height: 100%;
  background: white;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  animation: slideIn 0.3s ease;
}

.drawer-content {
  padding: 2rem;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.drawer-header h3 {
  color: #333;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
}

.transaction-details {
  flex: 1;
  margin-bottom: 2rem;
}

.detail-item {
  display: flex;
  align-items: center;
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

.copy-btn {
  background: #f8f9fa;
  border: 1px solid #ddd;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.drawer-actions {
  margin-top: auto;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(102, 126, 234, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(102, 126, 234, 0);
  }
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}
</style>