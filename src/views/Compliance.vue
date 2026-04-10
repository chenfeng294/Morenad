<template>
  <div class="compliance">
    <h1>合规治理看板</h1>
    <p class="function-description">提供合规检查和政策管理，确保系统操作符合法律法规和伦理标准</p>
    
    <!-- 合规检查按钮 -->
    <div class="compliance-check-section">
      <button class="btn primary" @click="runComplianceCheck">
        一键合规检查
      </button>
    </div>
    
    <!-- 合规报告 -->
    <div v-if="showComplianceReport" class="compliance-report">
      <h2>合规报告</h2>
      <div class="report-content">
        <div class="report-section">
          <h3>资金合规</h3>
          <div class="compliance-items">
            <div 
              v-for="item in complianceReport.funding" 
              :key="item.id"
              class="compliance-item"
              :class="item.status"
            >
              <div class="item-icon">
                <span v-if="item.status === 'compliant'">✓</span>
                <span v-else>✗</span>
              </div>
              <div class="item-content">
                <h4>{{ item.title }}</h4>
                <p>{{ item.description }}</p>
                <button v-if="item.status !== 'compliant'" class="btn secondary" @click="item.action()">
                  {{ item.actionText }}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="report-section">
          <h3>数据合规</h3>
          <div class="compliance-items">
            <div 
              v-for="item in complianceReport.data" 
              :key="item.id"
              class="compliance-item"
              :class="item.status"
            >
              <div class="item-icon">
                <span v-if="item.status === 'compliant'">✓</span>
                <span v-else>✗</span>
              </div>
              <div class="item-content">
                <h4>{{ item.title }}</h4>
                <p>{{ item.description }}</p>
                <button v-if="item.status !== 'compliant'" class="btn secondary" @click="item.action()">
                  {{ item.actionText }}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="report-section">
          <h3>AI伦理</h3>
          <div class="compliance-items">
            <div 
              v-for="item in complianceReport.aiEthics" 
              :key="item.id"
              class="compliance-item"
              :class="item.status"
            >
              <div class="item-icon">
                <span v-if="item.status === 'compliant'">✓</span>
                <span v-else>✗</span>
              </div>
              <div class="item-content">
                <h4>{{ item.title }}</h4>
                <p>{{ item.description }}</p>
                <button v-if="item.status !== 'compliant'" class="btn secondary" @click="item.action()">
                  {{ item.actionText }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 政策分类 -->
    <div class="policy-section">
      <h2>合规政策</h2>
      <div class="policy-categories">
        <div 
          v-for="category in policyCategories" 
          :key="category.id"
          class="category-tab"
          :class="{ active: selectedCategory === category.id }"
          @click="selectedCategory = category.id"
        >
          {{ category.name }}
        </div>
      </div>
      <div class="policies-list">
        <div 
          v-for="policy in filteredPolicies" 
          :key="policy.id"
          class="policy-card"
          @click="viewPolicyDetail(policy)"
        >
          <div class="policy-header">
            <h3>{{ policy.title }}</h3>
            <span class="policy-date">{{ policy.date }}</span>
          </div>
          <p class="policy-summary">{{ policy.summary }}</p>
          <div class="policy-actions">
            <button class="btn outline" @click.stop="favoritePolicy(policy)">
              {{ policy.isFavorite ? '取消收藏' : '收藏' }}
            </button>
            <button class="btn outline" @click.stop="sharePolicy(policy)">
              分享
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 政策详情弹窗 -->
    <div v-if="showPolicyDetail" class="modal">
      <div class="modal-content">
        <h3>{{ selectedPolicy?.title }}</h3>
        <div class="policy-detail">
          <div class="detail-item">
            <span class="label">发布日期：</span>
            <span class="value">{{ selectedPolicy?.date }}</span>
          </div>
          <div class="detail-item">
            <span class="label">分类：</span>
            <span class="value">{{ selectedPolicy?.category }}</span>
          </div>
          <div class="detail-item full-text">
            <span class="label">全文内容：</span>
            <div class="value">{{ selectedPolicy?.content }}</div>
          </div>
          <div class="detail-item full-text">
            <span class="label">解读文章：</span>
            <div class="value">{{ selectedPolicy?.interpretation }}</div>
          </div>
          <div class="detail-item full-text">
            <span class="label">合规建议：</span>
            <div class="value">{{ selectedPolicy?.recommendations }}</div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn secondary" @click="showPolicyDetail = false">
            关闭
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 政策分类
const policyCategories = [
  { id: 'funding', name: '资金合规' },
  { id: 'data', name: '数据合规' },
  { id: 'aiEthics', name: 'AI伦理' }
]

// 政策数据
const policies = ref([
  {
    id: 1,
    title: '智能合约资金安全管理规定',
    date: '2026-04-01',
    category: '资金合规',
    summary: '规范智能合约沙盒的资金管理，确保资金安全',
    content: '为确保智能合约沙盒的资金安全，所有沙盒必须设置单笔交易限额，白名单地址必须经过验证...',
    interpretation: '本规定旨在防止资金滥用，保护开发者资产安全...',
    recommendations: '建议开发者在创建沙盒时设置合理的限额，并定期检查白名单地址...',
    isFavorite: false
  },
  {
    id: 2,
    title: 'AI数据使用伦理指南',
    date: '2026-03-15',
    category: 'AI伦理',
    summary: '指导AI Agent的数据使用行为，确保符合伦理标准',
    content: 'AI Agent在使用数据时必须遵守数据隐私保护原则，不得滥用用户数据...',
    interpretation: '本指南强调了AI在数据使用方面的伦理责任...',
    recommendations: '开发者应确保Agent只使用合法获取的数据，并对敏感数据进行适当处理...',
    isFavorite: true
  },
  {
    id: 3,
    title: 'API调用合规规范',
    date: '2026-03-10',
    category: '数据合规',
    summary: '规范API调用行为，确保符合服务提供商的使用条款',
    content: '在调用第三方API时，必须遵守服务提供商的使用条款，不得进行恶意调用...',
    interpretation: '本规范旨在确保开发者在使用API时遵守相关法律法规和服务条款...',
    recommendations: '建议开发者在使用API前仔细阅读服务条款，并合理控制调用频率...',
    isFavorite: false
  }
])

// 状态管理
const selectedCategory = ref('funding')
const showPolicyDetail = ref(false)
const selectedPolicy = ref<any>(null)
const showComplianceReport = ref(false)

// 合规报告数据
const complianceReport = ref({
  funding: [
    {
      id: 1,
      title: '沙盒限额设置',
      description: '检测到沙盒[0xabc]未设置单日限额，存在资金风险',
      status: 'non-compliant',
      actionText: '去配置',
      action: () => {
        router.push('/sandbox')
      }
    },
    {
      id: 2,
      title: '白名单地址验证',
      description: '所有沙盒的白名单地址均已验证',
      status: 'compliant',
      actionText: '',
      action: () => {}
    }
  ],
  data: [
    {
      id: 1,
      title: '数据使用合规',
      description: '所有API调用均符合数据使用规范',
      status: 'compliant',
      actionText: '',
      action: () => {}
    }
  ],
  aiEthics: [
    {
      id: 1,
      title: 'AI伦理审查',
      description: 'Agent行为符合AI伦理规范',
      status: 'compliant',
      actionText: '',
      action: () => {}
    }
  ]
})

// 筛选政策
const filteredPolicies = computed(() => {
  return policies.value.filter(policy => {
    if (selectedCategory.value === 'funding') return policy.category === '资金合规'
    if (selectedCategory.value === 'data') return policy.category === '数据合规'
    if (selectedCategory.value === 'aiEthics') return policy.category === 'AI伦理'
    return true
  })
})

// 运行合规检查
const runComplianceCheck = () => {
  showComplianceReport.value = false
  
  // 模拟扫描过程
  setTimeout(() => {
    showComplianceReport.value = true
  }, 1500)
}

// 查看政策详情
const viewPolicyDetail = (policy: any) => {
  selectedPolicy.value = policy
  showPolicyDetail.value = true
}

// 收藏政策
const favoritePolicy = (policy: any) => {
  policy.isFavorite = !policy.isFavorite
}

// 分享政策
const sharePolicy = (_policy: any) => {
  // 模拟分享功能
  alert('政策链接已复制到剪贴板')
}
</script>

<style scoped>
.compliance {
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

.compliance-check-section {
  margin-bottom: 2rem;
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

.compliance-report {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
}

.compliance-report h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.report-section {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #eee;
}

.report-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.report-section h3 {
  margin-bottom: 1rem;
  color: #666;
}

.compliance-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.compliance-item {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid #28a745;
  background: #f8f9fa;
}

.compliance-item.non-compliant {
  border-left-color: #dc3545;
  background: #f8d7da;
}

.item-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #28a745;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  margin-right: 1rem;
  flex-shrink: 0;
}

.compliance-item.non-compliant .item-icon {
  background: #dc3545;
}

.item-content {
  flex: 1;
}

.item-content h4 {
  margin-bottom: 0.5rem;
  color: #333;
}

.item-content p {
  margin-bottom: 1rem;
  color: #666;
}

.policy-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.policy-section h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.policy-categories {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #eee;
  padding-bottom: 1rem;
}

.category-tab {
  padding: 0.5rem 1rem;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.3s;
}

.category-tab:hover {
  color: #667eea;
}

.category-tab.active {
  color: #667eea;
  border-bottom-color: #667eea;
  font-weight: bold;
}

.policies-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.policy-card {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.3s;
}

.policy-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.policy-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.policy-header h3 {
  color: #333;
  margin: 0;
}

.policy-date {
  font-size: 0.8rem;
  color: #666;
}

.policy-summary {
  margin-bottom: 1.5rem;
  color: #666;
  font-size: 0.9rem;
}

.policy-actions {
  display: flex;
  gap: 0.5rem;
}

.policy-actions .btn {
  flex: 1;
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
  max-width: 800px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.modal-content h3 {
  margin-bottom: 1.5rem;
  color: #333;
}

.policy-detail {
  margin-bottom: 2rem;
}

.detail-item {
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #eee;
}

.detail-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.detail-item.full-text {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.detail-item .label {
  font-weight: bold;
  color: #666;
}

.detail-item .value {
  color: #333;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
}
</style>