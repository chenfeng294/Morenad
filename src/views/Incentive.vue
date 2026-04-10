<template>
  <div class="incentive">
    <h1>协同激励协议</h1>
    <p class="function-description">激励Agent和开发者参与生态建设，通过完成任务获得奖励，促进系统活跃度和创新</p>
    
    <!-- 任务广场 -->
    <div class="task-plaza">
      <h2>任务广场</h2>
      <div class="filter-options">
        <div class="sort-option">
          <label>排序方式：</label>
          <select v-model="sortBy" @change="sortTasks">
            <option value="reward">奖励金额</option>
            <option value="difficulty">任务难度</option>
          </select>
        </div>
      </div>
      <div class="tasks-grid">
        <div 
          v-for="task in tasks" 
          :key="task.id"
          class="task-card"
        >
          <div class="task-header">
            <h3>{{ task.title }}</h3>
            <span class="task-type" :class="task.type">{{ task.type === 'bounty' ? '悬赏任务' : '日常任务' }}</span>
          </div>
          <p class="task-description">{{ task.description }}</p>
          <div class="task-metrics">
            <div class="metric">
              <span class="label">奖励</span>
              <span class="value">{{ task.reward }} USDC</span>
            </div>
            <div class="metric">
              <span class="label">难度</span>
              <span class="value">{{ task.difficulty }}</span>
            </div>
            <div class="metric" v-if="task.type === 'bounty'">
              <span class="label">已接受</span>
              <span class="value">{{ task.acceptedCount }}人</span>
            </div>
          </div>
          <div class="task-footer">
            <span class="task-deadline">截止时间：{{ task.deadline }}</span>
            <button 
              class="btn primary"
              :class="{ 'btn-disabled': task.status === 'accepted' }"
              @click="acceptTask(task)"
              :disabled="task.status === 'accepted'"
            >
              {{ task.status === 'accepted' ? '已接受' : '接受任务' }}
            </button>
          </div>
          <div v-if="task.type === 'bounty'" class="progress-bar">
            <div 
              class="progress" 
              :style="{ width: ((task.acceptedCount || 0) / (task.maxAcceptCount || 1)) * 100 + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 我的任务 -->
    <div class="my-tasks">
      <h2>我的任务</h2>
      <div class="tasks-table">
        <table>
          <thead>
            <tr>
              <th>任务名称</th>
              <th>奖励</th>
              <th>状态</th>
              <th>截止时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="task in myTasks" :key="task.id">
              <td>{{ task.title }}</td>
              <td>{{ task.reward }} USDC</td>
              <td :class="task.status">{{ task.status === 'in_progress' ? '进行中' : task.status === 'completed' ? '已完成' : '待开始' }}</td>
              <td>{{ task.deadline }}</td>
              <td>
                <button class="btn outline" @click="viewTaskDetail(task)">
                  查看详情
                </button>
                <button 
                  v-if="task.status === 'completed'"
                  class="btn primary"
                  @click="claimReward(task)"
                >
                  领取奖励
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- 任务详情弹窗 -->
    <div v-if="showTaskDetail" class="modal">
      <div class="modal-content">
        <h3>任务详情</h3>
        <div class="task-detail">
          <div class="detail-item">
            <span class="label">任务名称：</span>
            <span class="value">{{ selectedTask?.title }}</span>
          </div>
          <div class="detail-item">
            <span class="label">任务类型：</span>
            <span class="value">{{ selectedTask?.type === 'bounty' ? '悬赏任务' : '日常任务' }}</span>
          </div>
          <div class="detail-item">
            <span class="label">任务描述：</span>
            <span class="value">{{ selectedTask?.description }}</span>
          </div>
          <div class="detail-item">
            <span class="label">奖励金额：</span>
            <span class="value">{{ selectedTask?.reward }} USDC</span>
          </div>
          <div class="detail-item">
            <span class="label">任务难度：</span>
            <span class="value">{{ selectedTask?.difficulty }}</span>
          </div>
          <div class="detail-item">
            <span class="label">截止时间：</span>
            <span class="value">{{ selectedTask?.deadline }}</span>
          </div>
          <div class="detail-item">
            <span class="label">完成条件：</span>
            <span class="value">{{ selectedTask?.requirements }}</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn secondary" @click="showTaskDetail = false">
            关闭
          </button>
          <button 
            v-if="selectedTask?.status !== 'completed'"
            class="btn primary"
            @click="markAsCompleted(selectedTask)"
          >
            标记完成
          </button>
        </div>
      </div>
    </div>
    
    <!-- 奖励通知 -->
    <div v-if="showRewardNotification" class="notification reward">
      <div class="notification-content">
        <div class="notification-icon">🎁</div>
        <div class="notification-text">
          <h4>任务完成</h4>
          <p>任务[{{ completedTask?.title }}]已完成，奖励{{ completedTask?.reward }} USDC已到账！</p>
        </div>
        <button class="btn primary" @click="viewWallet">
          查看钱包
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 任务数据
const tasks = ref([
  {
    id: 1,
    title: '开发一个调用GPT-4的Agent',
    description: '开发一个能够调用GPT-4接口的智能Agent，实现基本的对话功能',
    reward: 100,
    difficulty: '高',
    type: 'bounty',
    status: 'available',
    deadline: '2026-04-30',
    acceptedCount: 5,
    maxAcceptCount: 10,
    requirements: '提交完整的代码，包含调用GPT-4的功能，能够正常运行'
  },
  {
    id: 2,
    title: '每日调用API 10次',
    description: '每天调用任意API服务10次，完成日常任务',
    reward: 1,
    difficulty: '低',
    type: 'daily',
    status: 'available',
    deadline: '2026-04-12',
    requirements: '完成10次API调用，提供调用记录'
  },
  {
    id: 3,
    title: '创建智能合约沙盒',
    description: '创建一个智能合约沙盒并配置安全策略',
    reward: 5,
    difficulty: '中',
    type: 'daily',
    status: 'available',
    deadline: '2026-04-12',
    requirements: '创建沙盒并配置单笔限额和白名单地址'
  },
  {
    id: 4,
    title: '开发图像生成Agent',
    description: '开发一个能够调用图像生成API的Agent',
    reward: 150,
    difficulty: '高',
    type: 'bounty',
    status: 'available',
    deadline: '2026-05-15',
    acceptedCount: 3,
    maxAcceptCount: 8,
    requirements: '提交完整的代码，能够生成高质量图像'
  }
])

// 我的任务
const myTasks = ref([
  {
    id: 1,
    title: '开发一个调用GPT-4的Agent',
    reward: 100,
    status: 'in_progress',
    deadline: '2026-04-30',
    requirements: '提交完整的代码，包含调用GPT-4的功能，能够正常运行'
  },
  {
    id: 2,
    title: '每日调用API 10次',
    reward: 1,
    status: 'completed',
    deadline: '2026-04-12',
    requirements: '完成10次API调用，提供调用记录'
  }
])

// 状态管理
const sortBy = ref('reward')
const showTaskDetail = ref(false)
const selectedTask = ref<any>(null)
const showRewardNotification = ref(false)
const completedTask = ref<any>(null)

// 排序任务
const sortTasks = () => {
  if (sortBy.value === 'reward') {
    tasks.value.sort((a, b) => b.reward - a.reward)
  } else if (sortBy.value === 'difficulty') {
    const difficultyOrder: Record<string, number> = { '高': 3, '中': 2, '低': 1 }
    tasks.value.sort((a, b) => (difficultyOrder[b.difficulty] || 0) - (difficultyOrder[a.difficulty] || 0))
  }
}

// 接受任务
const acceptTask = (task: any) => {
  task.status = 'accepted'
  task.acceptedCount++
  
  // 添加到我的任务列表
  myTasks.value.push({
    ...task,
    status: 'pending'
  })
  
  // 显示通知
  alert('任务已接受，已自动创建任务专属沙盒')
}

// 查看任务详情
const viewTaskDetail = (task: any) => {
  selectedTask.value = task
  showTaskDetail.value = true
}

// 标记任务完成
const markAsCompleted = (task: any) => {
  task.status = 'completed'
  showTaskDetail.value = false
  
  // 显示奖励通知
  completedTask.value = task
  showRewardNotification.value = true
  
  // 3秒后关闭通知
  setTimeout(() => {
    showRewardNotification.value = false
  }, 5000)
}

// 领取奖励
const claimReward = (task: any) => {
  alert(`奖励${task.reward} USDC已发放到您的账户`)
}

// 查看钱包
const viewWallet = () => {
  router.push('/workbench')
  showRewardNotification.value = false
}
</script>

<style scoped>
.incentive {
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

.task-plaza {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
}

.task-plaza h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.filter-options {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1.5rem;
}

.sort-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sort-option label {
  color: #666;
  font-weight: bold;
}

.sort-option select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.tasks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.task-card {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  transition: transform 0.3s;
  position: relative;
}

.task-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.task-header h3 {
  color: #333;
  margin: 0;
}

.task-type {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: bold;
}

.task-type.bounty {
  background: #d4edda;
  color: #155724;
}

.task-type.daily {
  background: #d1ecf1;
  color: #0c5460;
}

.task-description {
  margin-bottom: 1.5rem;
  color: #666;
  font-size: 0.9rem;
}

.task-metrics {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.metric {
  flex: 1;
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

.task-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.task-deadline {
  font-size: 0.8rem;
  color: #666;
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

.btn-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: #eee;
  border-radius: 3px;
  overflow: hidden;
}

.progress {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 3px;
  transition: width 0.3s;
}

.my-tasks {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.my-tasks h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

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

.modal-content h3 {
  margin-bottom: 1.5rem;
  color: #333;
}

.task-detail {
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
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1001;
  animation: slideIn 0.3s ease;
  border-left: 4px solid #28a745;
}

.notification.reward {
  border-left-color: #667eea;
}

.notification-content {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.notification-icon {
  font-size: 2rem;
}

.notification-text h4 {
  margin: 0 0 0.5rem 0;
  color: #333;
}

.notification-text p {
  margin: 0;
  color: #666;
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