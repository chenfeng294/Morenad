<template>
  <div class="sandbox">
    <h1>智能合约沙盒</h1>
    <p class="function-description">为Agent任务提供受限的资金执行环境，确保资金安全，支持生命周期管理和实时状态监控</p>
    
    <!-- 创建沙盒按钮 -->
    <div class="create-section">
      <button class="btn primary" @click="() => { resetCreateSandboxState(); showCreateModal = true }">
        创建新沙盒
      </button>
    </div>
    
    <!-- 沙盒列表 -->
    <div class="sandbox-list">
      <div 
        v-for="sandbox in sandboxes" 
        :key="sandbox.id"
        class="sandbox-card"
        :class="{ 
          'paused': sandbox.status === 'paused', 
          'terminated': sandbox.status === 'terminated',
          'warning': sandbox.status === 'warning'
        }"
      >
        <div class="sandbox-header">
          <h3>{{ sandbox.name }}</h3>
          <div class="status-container">
            <span class="status" :class="sandbox.status">
              {{ statusText[sandbox.status] }}
            </span>
            <span class="status-light" :class="sandbox.status"></span>
          </div>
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
          <div class="metric">
            <span class="label">策略</span>
            <span class="value">{{ sandbox.strategy }}</span>
          </div>
          <div class="metric" v-if="sandbox.estimatedCalls">
            <span class="label">预计可执行次数</span>
            <span class="value">{{ sandbox.estimatedCalls }}</span>
          </div>
        </div>
        <div class="sandbox-actions">
          <button 
            v-if="sandbox.status === 'running'"
            class="btn secondary"
            @click="pauseSandbox(sandbox)"
            :disabled="sandbox.isProcessing"
          >
            {{ sandbox.isProcessing ? '处理中...' : '暂停' }}
          </button>
          <button 
            v-else-if="sandbox.status === 'paused'"
            class="btn secondary"
            @click="resumeSandbox(sandbox)"
            :disabled="sandbox.isProcessing"
          >
            {{ sandbox.isProcessing ? '处理中...' : '恢复' }}
          </button>
          <button 
            class="btn danger" 
            @click="terminateSandbox(sandbox)"
            :disabled="sandbox.isProcessing"
          >
            {{ sandbox.isProcessing ? '处理中...' : '终止' }}
          </button>
          <button class="btn outline" @click="viewDetails(sandbox)">
            查看详情
          </button>
        </div>
      </div>
    </div>
    
    <!-- 创建沙盒模态框 -->
    <div v-if="showCreateModal" class="modal">
      <div class="modal-content create-modal">
        <h3>创建智能合约沙盒</h3>
        
        <!-- 步骤条 -->
        <div class="steps">
          <div 
            v-for="(step, index) in steps" 
            :key="step.id"
            class="step"
            :class="{ active: currentStep === index, completed: currentStep > index }"
          >
            <div class="step-number">{{ index + 1 }}</div>
            <div class="step-label">{{ step.label }}</div>
          </div>
        </div>
        
        <!-- 步骤内容 -->
        <div class="step-content">
          <!-- 步骤1：选择模板 -->
          <div v-if="currentStep === 0" class="template-selection">
            <h4>选择沙盒模板</h4>
            <div class="template-grid">
              <div 
                v-for="template in templates" 
                :key="template.id"
                class="template-card"
                :class="{ selected: selectedTemplate === template.id }"
                @click="selectTemplate(template)"
              >
                <h5>{{ template.name }}</h5>
                <p>{{ template.description }}</p>
                <div class="template-params">
                  <span>预算：{{ template.budget }} USDC</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 步骤2：设置单笔限额 -->
          <div v-if="currentStep === 1" class="limit-setting">
            <h4>设置单笔限额</h4>
            <div class="input-group">
              <label>单笔交易限额（USDC）：</label>
              <input 
                type="number" 
                v-model.number="sandboxConfig.singleLimit"
                min="0.01"
                step="0.01"
              />
            </div>
            <div class="estimated-calls">
              预计可执行次数：{{ estimatedCalls }}次
            </div>
          </div>
          
          <!-- 步骤3：设置白名单地址 -->
          <div v-if="currentStep === 2" class="whitelist-setting">
            <h4>设置白名单地址</h4>
            <div class="input-group">
              <label>白名单地址：</label>
              <input 
                type="text" 
                v-model="sandboxConfig.whitelist"
                placeholder="输入算力资源交易所的支付地址"
              />
            </div>
          </div>
          
          <!-- 步骤4：确认资金划拨 -->
          <div v-if="currentStep === 3" class="confirmation">
            <h4>确认资金划拨</h4>
            <div class="config-summary">
              <div class="summary-item">
                <span>模板：</span>
                <span>{{ selectedTemplateData?.name }}</span>
              </div>
              <div class="summary-item">
                <span>预算：</span>
                <span>{{ sandboxConfig.budget }} USDC</span>
              </div>
              <div class="summary-item">
                <span>单笔限额：</span>
                <span>{{ sandboxConfig.singleLimit }} USDC</span>
              </div>
              <div class="summary-item">
                <span>白名单地址：</span>
                <span>{{ sandboxConfig.whitelist }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 导航按钮 -->
        <div class="modal-actions">
          <button 
            v-if="currentStep > 0"
            class="btn secondary"
            @click="prevStep"
          >
            上一步
          </button>
          <button 
            v-if="currentStep < steps.length - 1"
            class="btn primary"
            @click="nextStep"
            :disabled="!canProceed"
          >
            下一步
          </button>
          <button 
            v-if="currentStep === steps.length - 1"
            class="btn primary"
            @click="createSandbox"
          >
            创建沙盒
          </button>
          <button class="btn outline" @click="showCreateModal = false">
            取消
          </button>
        </div>
      </div>
    </div>
    
    <!-- 暂停确认弹窗 -->
    <div v-if="showPauseConfirm" class="modal">
      <div class="modal-content">
        <h3>暂停沙盒确认</h3>
        <p>暂停后Agent将无法发起支付，确定要暂停吗？</p>
        <div class="modal-actions">
          <button class="btn secondary" @click="showPauseConfirm = false">
            取消
          </button>
          <button class="btn primary" @click="confirmPause">
            确定暂停
          </button>
        </div>
      </div>
    </div>
    
    <!-- 终止确认弹窗 -->
    <div v-if="showTerminateConfirm" class="modal">
      <div class="modal-content">
        <h3>终止沙盒确认</h3>
        <p>终止后将回收剩余资金，确定要终止吗？</p>
        <div class="modal-actions">
          <button class="btn secondary" @click="showTerminateConfirm = false">
            取消
          </button>
          <button class="btn danger" @click="confirmTerminate">
            确定终止
          </button>
        </div>
      </div>
    </div>
    
    <!-- 清算流程弹窗 -->
    <div v-if="showLiquidation" class="modal">
      <div class="modal-content">
        <h3>清算中...</h3>
        <div class="progress-bar">
          <div class="progress" :style="{ width: liquidationProgress + '%' }"></div>
        </div>
        <p>{{ liquidationMessage }}</p>
      </div>
    </div>
    
    <!-- 成功通知 -->
    <div v-if="showNotification" class="notification">
      {{ notificationMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// 沙盒数据
const sandboxes = ref([
  {
    id: 1,
    name: 'GPT-4试用沙盒',
    balance: 0.8,
    calls: 2,
    status: 'running',
    strategy: '基础任务',
    isProcessing: false,
    estimatedCalls: 8
  },
  {
    id: 2,
    name: '图像生成沙盒',
    balance: 50,
    calls: 15,
    status: 'paused',
    strategy: '复杂任务',
    isProcessing: false,
    estimatedCalls: 50
  },
  {
    id: 3,
    name: '数据查询沙盒',
    balance: 100,
    calls: 5,
    status: 'running',
    strategy: '紧急任务',
    isProcessing: false,
    estimatedCalls: 20
  }
])

// 状态文本
const statusText: Record<string, string> = {
  running: '运行中',
  paused: '已暂停',
  terminated: '已终止',
  warning: '警告'
}

// 创建沙盒相关状态
const showCreateModal = ref(false)
const steps = [
  { id: 1, label: '选择模板' },
  { id: 2, label: '设置单笔限额' },
  { id: 3, label: '设置白名单地址' },
  { id: 4, label: '确认资金划拨' }
]
const currentStep = ref(0)

// 重置创建沙盒状态
const resetCreateSandboxState = () => {
  currentStep.value = 0
  selectedTemplate.value = ''
  sandboxConfig.value = {
    budget: 0,
    singleLimit: 0.1,
    whitelist: '0x1234567890123456789012345678901234567890'
  }
}

// 模板数据
const templates = [
  {
    id: 'basic',
    name: '基础任务',
    description: '适用于简单的API调用任务',
    budget: 10,
    defaultLimit: 0.1
  },
  {
    id: 'complex',
    name: '复杂任务',
    description: '适用于需要多次API调用的复杂任务',
    budget: 100,
    defaultLimit: 0.5
  },
  {
    id: 'urgent',
    name: '紧急任务',
    description: '适用于需要快速完成的紧急任务',
    budget: 500,
    defaultLimit: 1.0
  }
]

// 沙盒配置
const selectedTemplate = ref('')
const sandboxConfig = ref({
  budget: 0,
  singleLimit: 0.1,
  whitelist: '0x1234567890123456789012345678901234567890'
})

// 其他状态
const showPauseConfirm = ref(false)
const showTerminateConfirm = ref(false)
const showLiquidation = ref(false)
const liquidationProgress = ref(0)
const liquidationMessage = ref('')
const showNotification = ref(false)
const notificationMessage = ref('')
const selectedSandbox = ref<any>(null)

// 计算属性
const selectedTemplateData = computed(() => {
  return templates.find(t => t.id === selectedTemplate.value)
})

const estimatedCalls = computed(() => {
  if (sandboxConfig.value.singleLimit > 0) {
    return Math.floor(sandboxConfig.value.budget / sandboxConfig.value.singleLimit)
  }
  return 0
})

const canProceed = computed(() => {
  if (currentStep.value === 0) {
    return selectedTemplate.value !== ''
  } else if (currentStep.value === 1) {
    return sandboxConfig.value.singleLimit > 0
  } else if (currentStep.value === 2) {
    return sandboxConfig.value.whitelist !== ''
  }
  return true
})

// 选择模板
const selectTemplate = (template: any) => {
  console.log('选择模板:', template)
  selectedTemplate.value = template.id
  sandboxConfig.value.budget = template.budget
  sandboxConfig.value.singleLimit = template.defaultLimit
  console.log('selectedTemplate:', selectedTemplate.value)
  console.log('canProceed:', canProceed.value)
}

// 步骤导航
const nextStep = () => {
  if (currentStep.value < steps.length - 1) {
    currentStep.value++
  }
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

// 创建沙盒
const createSandbox = () => {
  showCreateModal.value = false
  
  // 模拟合约创建过程
  setTimeout(() => {
    const newSandbox = {
      id: sandboxes.value.length + 1,
      name: `${selectedTemplateData.value?.name || '基础'}沙盒`,
      balance: sandboxConfig.value.budget,
      calls: 0,
      status: 'running',
      strategy: selectedTemplateData.value?.name || '基础',
      isProcessing: false,
      estimatedCalls: estimatedCalls.value
    }
    sandboxes.value.push(newSandbox)
    
    showNotification.value = true
    notificationMessage.value = '沙盒创建成功！合约地址已复制到剪贴板'
    
    // 重置创建沙盒状态
    resetCreateSandboxState()
    
    setTimeout(() => {
      showNotification.value = false
    }, 3000)
  }, 1000)
}

// 暂停沙盒
const pauseSandbox = (sandbox: any) => {
  selectedSandbox.value = sandbox
  showPauseConfirm.value = true
}

const confirmPause = () => {
  if (selectedSandbox.value) {
    selectedSandbox.value.isProcessing = true
    setTimeout(() => {
      selectedSandbox.value.status = 'paused'
      selectedSandbox.value.isProcessing = false
      showPauseConfirm.value = false
      showNotification.value = true
      notificationMessage.value = '沙盒已暂停'
      setTimeout(() => {
        showNotification.value = false
      }, 2000)
    }, 1000)
  }
}

// 恢复沙盒
const resumeSandbox = (sandbox: any) => {
  sandbox.isProcessing = true
  setTimeout(() => {
    sandbox.status = 'running'
    sandbox.isProcessing = false
    showNotification.value = true
    notificationMessage.value = '沙盒已恢复运行'
    setTimeout(() => {
      showNotification.value = false
    }, 2000)
  }, 1000)
}

// 终止沙盒
const terminateSandbox = (sandbox: any) => {
  selectedSandbox.value = sandbox
  showTerminateConfirm.value = true
}

const confirmTerminate = () => {
  if (selectedSandbox.value) {
    selectedSandbox.value.isProcessing = true
    showTerminateConfirm.value = false
    showLiquidation.value = true
    liquidationProgress.value = 0
    liquidationMessage.value = '正在回收剩余资金...'
    
    // 模拟清算过程
    const interval = setInterval(() => {
      liquidationProgress.value += 20
      if (liquidationProgress.value >= 100) {
        clearInterval(interval)
        setTimeout(() => {
          showLiquidation.value = false
          const refundAmount = selectedSandbox.value.balance
          // 从列表中移除沙盒
          sandboxes.value = sandboxes.value.filter(s => s.id !== selectedSandbox.value.id)
          
          showNotification.value = true
          notificationMessage.value = `已退回${refundAmount} USDC至主账户`
          setTimeout(() => {
            showNotification.value = false
          }, 3000)
        }, 500)
      }
    }, 200)
  }
}

// 查看详情
const viewDetails = (sandbox: any) => {
  // 这里可以跳转到详情页或显示详情弹窗
  console.log('查看沙盒详情:', sandbox)
}
</script>

<style scoped>
.sandbox {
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

.create-section {
  margin-bottom: 2rem;
}

.btn {
  padding: 0.75rem 1.5rem;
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

.btn.danger {
  background: #ff4757;
  color: white;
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

.sandbox-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.sandbox-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s;
  position: relative;
}

.sandbox-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.sandbox-card.paused {
  background: #f8f9fa;
  border-left: 4px solid #ffc107;
}

.sandbox-card.terminated {
  background: #f8f9fa;
  border-left: 4px solid #6c757d;
  opacity: 0.7;
}

.sandbox-card.warning {
  background: #fff3cd;
  border-left: 4px solid #ffc107;
  animation: shake 0.5s ease-in-out;
}

.processing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  backdrop-filter: blur(2px);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.sandbox-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.sandbox-header h3 {
  color: #333;
}

.status-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

.status.warning {
  background: #fff3cd;
  color: #856404;
}

.status-light {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.status-light.running {
  background: #28a745;
  animation-duration: 3s;
}

.status-light.paused {
  background: #ffc107;
  animation: none;
}

.status-light.terminated {
  background: #6c757d;
  animation: none;
}

.status-light.warning {
  background: #dc3545;
  animation-duration: 1s;
}

.sandbox-metrics {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.metric {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.metric .label {
  color: #666;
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
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.create-modal {
  max-width: 800px;
}

.modal-content h3 {
  margin-bottom: 1.5rem;
  color: #333;
}

.steps {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
  position: relative;
}

.steps::before {
  content: '';
  position: absolute;
  top: 15px;
  left: 0;
  right: 0;
  height: 2px;
  background: #eee;
  z-index: 1;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 2;
}

.step-number {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #eee;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  margin-bottom: 0.5rem;
  transition: all 0.3s;
}

.step.active .step-number {
  background: #667eea;
  color: white;
}

.step.completed .step-number {
  background: #28a745;
  color: white;
}

.step-label {
  font-size: 0.8rem;
  color: #666;
}

.step.active .step-label {
  color: #667eea;
  font-weight: bold;
}

.step-content {
  margin-bottom: 2rem;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.template-card {
  padding: 1.5rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.template-card:hover {
  border-color: #667eea;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.template-card.selected {
  border-color: #667eea;
  background: #f0f4ff;
}

.template-card h5 {
  margin-bottom: 0.5rem;
  color: #333;
}

.template-card p {
  margin-bottom: 1rem;
  color: #666;
  font-size: 0.9rem;
}

.template-params {
  font-size: 0.8rem;
  color: #667eea;
  font-weight: bold;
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

.estimated-calls {
  color: #667eea;
  font-weight: bold;
  margin-top: 0.5rem;
}

.config-summary {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.summary-item:last-child {
  border-bottom: none;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.progress-bar {
  width: 100%;
  height: 20px;
  background: #eee;
  border-radius: 10px;
  overflow: hidden;
  margin: 1rem 0;
}

.progress {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  transition: width 0.3s;
}

.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #4CAF50;
  color: white;
  padding: 1rem;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1001;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}
</style>