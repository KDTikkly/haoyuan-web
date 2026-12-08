import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import { i18n } from './i18n'
import './assets/css/main.css'
import './styles/motion.css'
import { vReveal, vAmbientGlow } from './composables/useReveal'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('./views/HomeView.vue') },
    { path: '/experience', name: 'experience', component: () => import('./views/ExperienceView.vue') },
    { path: '/projects', name: 'projects', component: () => import('./views/ProjectsView.vue') },
    { path: '/gaming', name: 'gaming', component: () => import('./views/GamingView.vue') },
    { path: '/resume', name: 'resume', component: () => import('./views/ResumeView.vue') },
    { path: '/admin', name: 'admin', component: () => import('./views/AdminView.vue') },
    { path: '/hidden-admin', redirect: '/admin' },
  ],
  scrollBehavior: () => ({ top: 0 })
})

createApp(App)
  .use(router)
  .use(i18n)
  .directive('reveal', vReveal)
  .directive('ambient-glow', vAmbientGlow)
  .mount('#app')
