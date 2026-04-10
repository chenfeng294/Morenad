<template>
  <div class="home">
    <div class="empty-state">
      <h1>AutoSpend系统</h1>
      <p>请从左侧导航栏访问功能模块</p>
    </div>
  </div>
</template>

<script setup lang="ts">
// Home组件
</script>

<style scoped>
.home {
  width: 100%;
  min-height: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state {
  text-align: center;
  padding: 4rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.empty-state h1 {
  margin-bottom: 1rem;
  color: #333;
}

.empty-state p {
  color: #666;
  font-size: 1.1rem;
}
</style>