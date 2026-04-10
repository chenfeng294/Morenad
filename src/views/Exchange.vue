<template>
  <div class="exchange">
    <h1>算力资源交易所</h1>
    <p class="function-description">标准化的AI服务市场，提供可支付的API资源目录，支持免费试用和快速部署</p>
    
    <!-- 分类筛选 -->
    <div class="filter-section">
      <div class="categories">
        <button 
          v-for="category in categories" 
          :key="category.id"
          :class="{ active: selectedCategory === category.id }"
          @click="selectedCategory = category.id"
        >
          {{ category.name }}
        </button>
      </div>
      <div class="sort-options">
        <label>排序方式：</label>
        <select v-model="sortBy" @change="sortItems">
          <option value="price">价格</option>
          <option value="performance">性能</option>
          <option value="rating">评分</option>
        </select>
      </div>
    </div>
    
    <!-- 商品列表 -->
    <div class="products-grid">
      <div 
        v-for="product in filteredProducts" 
        :key="product.id"
        class="product-card"
      >
        <h3>{{ product.name }}</h3>
        <p class="description">{{ product.description }}</p>
        <div class="product-metrics">
          <div class="metric">
            <span class="label">调用价格</span>
            <span class="value">{{ product.price }} USDC</span>
          </div>
          <div class="metric">
            <span class="label">响应时间</span>
            <span class="value">{{ product.responseTime }}ms</span>
          </div>
          <div class="metric">
            <span class="label">成功率</span>
            <span class="value">{{ product.successRate }}%</span>
          </div>
          <div class="metric">
            <span class="label">用户评分</span>
            <span class="value">{{ product.rating }}/5</span>
          </div>
        </div>
        <div class="product-actions">
          <button class="btn primary" @click="showTrialModal(product)">
            免费试用
          </button>
          <button class="btn secondary">
            查看详情
          </button>
        </div>
      </div>
    </div>
    
    <!-- 试用确认弹窗 -->
    <div v-if="showTrialConfirm" class="modal">
      <div class="modal-content">
        <h3>免费试用确认</h3>
        <p>系统将为您创建一个 1 USDC 预算的智能合约沙盒，允许调用该API 10次。</p>
        <div class="modal-params">
          <div class="param">
            <span>服务名称：</span>
            <span>{{ selectedProduct?.name }}</span>
          </div>
          <div class="param">
            <span>预算：</span>
            <span>1 USDC</span>
          </div>
          <div class="param">
            <span>调用次数：</span>
            <span>10次</span>
          </div>
          <div class="param">
            <span>目标地址：</span>
            <span>{{ selectedProduct?.address }}</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn secondary" @click="showTrialConfirm = false">
            取消
          </button>
          <button class="btn primary" @click="confirmTrial">
            确认启动
          </button>
        </div>
      </div>
    </div>
    
    <!-- 部署中弹窗 -->
    <div v-if="isDeploying" class="modal">
      <div class="modal-content">
        <h3>部署中...</h3>
        <div class="progress-bar">
          <div class="progress" :style="{ width: deployProgress + '%' }"></div>
        </div>
        <p>{{ deployMessage }}</p>
      </div>
    </div>
    
    <!-- 通知 -->
    <div v-if="showNotification" class="notification">
      {{ notificationMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 分类数据
const categories = [
  { id: 'all', name: '全部' },
  { id: 'llm', name: 'LLM' },
  { id: 'image', name: '图像生成' },
  { id: 'data', name: '数据查询' },
  { id: 'tool', name: '工具调用' }
]

// 商品数据
const products = ref([
  {
    id: 1,
    name: 'GPT-4',
    description: 'OpenAI的最新大语言模型，支持复杂任务处理',
    price: 0.5,
    responseTime: 800,
    successRate: 99.5,
    rating: 4.8,
    category: 'llm',
    address: '0x1234567890123456789012345678901234567890'
  },
  {
    id: 2,
    name: 'DALL-E 3',
    description: 'OpenAI的图像生成模型，支持高分辨率图像创建',
    price: 1.2,
    responseTime: 1500,
    successRate: 98.2,
    rating: 4.7,
    category: 'image',
    address: '0x0987654321098765432109876543210987654321'
  },
  {
    id: 3,
    name: 'Bing Search',
    description: '微软的搜索引擎API，提供实时数据查询',
    price: 0.1,
    responseTime: 300,
    successRate: 99.8,
    rating: 4.5,
    category: 'data',
    address: '0xabcdef1234567890abcdef1234567890abcdef12'
  },
  {
    id: 4,
    name: 'SerpAPI',
    description: '通用搜索引擎API，支持多种搜索服务',
    price: 0.05,
    responseTime: 400,
    successRate: 99.0,
    rating: 4.4,
    category: 'data',
    address: '0xfedcba0987654321fedcba0987654321fedcba09'
  },
  {
    id: 5,
    name: 'Stable Diffusion',
    description: '开源图像生成模型，支持多种风格',
    price: 0.8,
    responseTime: 1200,
    successRate: 97.5,
    rating: 4.6,
    category: 'image',
    address: '0x1122334455667788990011223344556677889900'
  },
  {
    id: 6,
    name: 'Wolfram Alpha',
    description: '计算知识引擎，支持数学、科学等查询',
    price: 0.2,
    responseTime: 500,
    successRate: 99.9,
    rating: 4.9,
    category: 'tool',
    address: '0x2233445566778899001122334455667788990011'
  }
])

// 状态管理
const selectedCategory = ref('all')
const sortBy = ref('price')
const showTrialConfirm = ref(false)
const selectedProduct = ref<any>(null)
const isDeploying = ref(false)
const deployProgress = ref(0)
const deployMessage = ref('')
const showNotification = ref(false)
const notificationMessage = ref('')

// 筛选商品
const filteredProducts = computed(() => {
  let filtered = products.value
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(p => p.category === selectedCategory.value)
  }
  return filtered
})

// 排序商品
const sortItems = () => {
  const sortKey = sortBy.value
  products.value.sort((a, b) => {
    if (sortKey === 'price') {
      return a.price - b.price
    } else if (sortKey === 'performance') {
      return a.responseTime - b.responseTime
    } else if (sortKey === 'rating') {
      return b.rating - a.rating
    }
    return 0
  })
}

// 显示试用确认弹窗
const showTrialModal = (product: any) => {
  selectedProduct.value = product
  showTrialConfirm.value = true
}

// 确认试用
const confirmTrial = () => {
  showTrialConfirm.value = false
  isDeploying.value = true
  deployProgress.value = 0
  deployMessage.value = '正在部署智能合约沙盒...'
  
  // 模拟部署过程
  const interval = setInterval(() => {
    deployProgress.value += 10
    if (deployProgress.value === 50) {
      deployMessage.value = '正在配置预算和调用限制...'
    } else if (deployProgress.value === 80) {
      deployMessage.value = '正在连接到API服务...'
    }
    if (deployProgress.value >= 100) {
      clearInterval(interval)
      isDeploying.value = false
      showNotification.value = true
      notificationMessage.value = '试用沙盒已就绪，剩余调用次数：10'
      
      // 3秒后关闭通知并跳转到沙盒页面
      setTimeout(() => {
        showNotification.value = false
        router.push('/sandbox')
      }, 3000)
    }
  }, 200)
}
</script>

<style scoped>
.exchange {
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

.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.categories {
  display: flex;
  gap: 0.5rem;
}

.categories button {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
}

.categories button:hover {
  border-color: #667eea;
  color: #667eea;
}

.categories button.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.sort-options {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sort-options select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.product-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.product-card h3 {
  margin-bottom: 0.5rem;
  color: #333;
}

.description {
  margin-bottom: 1rem;
  color: #666;
  font-size: 0.9rem;
}

.product-metrics {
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

.product-actions {
  display: flex;
  gap: 1rem;
}

.btn {
  flex: 1;
  padding: 0.75rem;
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

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
  margin-bottom: 1rem;
  color: #333;
}

.modal-content p {
  margin-bottom: 1.5rem;
  color: #666;
}

.modal-params {
  margin-bottom: 1.5rem;
}

.param {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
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
</style>