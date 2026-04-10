import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Monitor',
      component: () => import('./views/Monitor.vue')
    },
    {
      path: '/monitor',
      name: 'Monitor',
      component: () => import('./views/Monitor.vue')
    },
    {
      path: '/exchange',
      name: 'Exchange',
      component: () => import('./views/Exchange.vue')
    },
    {
      path: '/sandbox',
      name: 'Sandbox',
      component: () => import('./views/Sandbox.vue')
    },
    {
      path: '/gateway',
      name: 'Gateway',
      component: () => import('./views/Gateway.vue')
    },
    {
      path: '/settlement',
      name: 'Settlement',
      component: () => import('./views/Settlement.vue')
    },
    {
      path: '/incentive',
      name: 'Incentive',
      component: () => import('./views/Incentive.vue')
    },
    {
      path: '/compliance',
      name: 'Compliance',
      component: () => import('./views/Compliance.vue')
    },
    {
      path: '/workbench',
      name: 'Workbench',
      component: () => import('./views/Workbench.vue')
    }
  ]
})

export default router