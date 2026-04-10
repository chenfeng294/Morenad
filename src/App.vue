<template>
  <div class="app">
    <header class="header">
      <div class="logo">AutoSpend 系统</div>
    </header>
    <div class="container">
      <!-- 左侧导航栏 -->
      <aside class="sidebar-left">
        <nav class="main-nav">

          <router-link to="/monitor" class="nav-item">
            <span class="nav-icon">📊</span>
            <span class="nav-text">全局态势感知</span>
          </router-link>
          <router-link to="/exchange" class="nav-item">
            <span class="nav-icon">💾</span>
            <span class="nav-text">算力资源交易所</span>
          </router-link>
          <router-link to="/sandbox" class="nav-item">
            <span class="nav-icon">🔒</span>
            <span class="nav-text">智能合约沙盒</span>
          </router-link>
          <router-link to="/gateway" class="nav-item">
            <span class="nav-icon">🛡️</span>
            <span class="nav-text">意图验证网关</span>
          </router-link>
          <router-link to="/settlement" class="nav-item">
            <span class="nav-icon">💰</span>
            <span class="nav-text">原子结算引擎</span>
          </router-link>
          <router-link to="/incentive" class="nav-item">
            <span class="nav-icon">🎁</span>
            <span class="nav-text">协同激励协议</span>
          </router-link>
          <router-link to="/compliance" class="nav-item">
            <span class="nav-icon">📋</span>
            <span class="nav-text">合规治理看板</span>
          </router-link>
          <router-link to="/workbench" class="nav-item">
            <span class="nav-icon">👨‍💻</span>
            <span class="nav-text">开发者工作台</span>
          </router-link>
        </nav>
        <!-- 系统健康度监控 -->
        <div class="system-health">
          <h3>系统健康度</h3>
          <div class="health-item">
            <span>节点状态</span>
            <span class="status-dot healthy"></span>
          </div>
          <div class="health-item">
            <span>Gas价格</span>
            <span class="gas-price">15 Gwei</span>
          </div>
          <div class="health-item">
            <span>网络拥堵</span>
            <span class="status-dot normal"></span>
          </div>
        </div>
      </aside>
      
      <!-- 中间内容区 -->
      <main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
      

    </div>
  </div>
</template>

<script setup lang="ts">
// App组件
</script>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 200;
  height: 64px;
}

.logo {
  font-size: 1.75rem;
  font-weight: 700;
}

.container {
  flex: 1;
  display: flex;
  width: 100%;
  height: calc(100vh - 64px);
  margin-top: 64px;
}

/* 左侧导航栏 */
.sidebar-left {
  width: 200px;
  background: #f8f9fa;
  border-right: 1px solid #e9ecef;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  overflow-y: auto;
  position: fixed;
  left: 0;
  top: 64px;
  bottom: 0;
  z-index: 100;
}

/* 中间内容区 */
.content {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
  background: #f5f5f5;
  height: 100%;
  margin-left: 200px;
}



.nav-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 0.8rem;
  border-radius: 6px;
  color: #495057;
  text-decoration: none;
  transition: all 0.3s;
  font-size: 0.9rem;
}

.nav-item:hover {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.nav-item.router-link-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.nav-icon {
  font-size: 1.2rem;
  width: 24px;
  text-align: center;
}

/* 系统健康度 */
.system-health {
  margin-top: auto;
  padding: 0.8rem;
  background: white;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.system-health h3 {
  font-size: 0.8rem;
  font-weight: bold;
  margin-bottom: 0.8rem;
  color: #495057;
}

.health-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.6rem;
  font-size: 0.75rem;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.status-dot.healthy {
  background: #28a745;
}

.status-dot.normal {
  background: #ffc107;
}

.status-dot.warning {
  background: #dc3545;
}

.gas-price {
  font-weight: bold;
  color: #667eea;
}









.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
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

/* 响应式设计 */
@media (max-width: 1200px) {
  .sidebar-right {
    width: 250px;
  }
  
  .sidebar-left {
    width: 200px;
  }
}

@media (max-width: 992px) {
  .sidebar-right {
    display: none;
  }
  
  .sidebar-left {
    width: 180px;
  }
}

@media (max-width: 768px) {
  .container {
    flex-direction: column;
  }
  
  .sidebar-left {
    width: 100%;
    flex-direction: row;
    padding: 1rem;
    overflow-x: auto;
    border-right: none;
    border-bottom: 1px solid #e9ecef;
  }
  
  .main-nav {
    flex-direction: row;
  }
  
  .nav-item {
    white-space: nowrap;
  }
  
  .system-health {
    display: none;
  }
}
</style>