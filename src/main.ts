// main.ts
import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'
import Vant from 'vant'
import 'vant/lib/index.css'

// 路由配置
const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('./views/Home.vue')
  },
  {
    path: '/discover',
    name: 'Discover', 
    component: () => import('./views/Discover.vue')
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('./views/Profile.vue')
  },
  {
    path: '/message',
    name: 'Message',
    component: () => import('./views/Message.vue')
  },
  {
    path: '/video/:id',
    name: 'VideoDetail',
    component: () => import('./views/VideoDetail.vue')
  },
  {
    path: '/user/:id',
    name: 'UserProfile',
    component: () => import('./views/UserProfile.vue')
  },
  {
    path: '/note/:id',
    name: 'NoteDetail',
    component: () => import('./views/NoteDetail.vue')
  },
  {
    path: '/short-video',
    name: 'ShortVideo',
    component: () => import('./views/ShortVideoFeed.vue')
  },
  // 新增登录注册路由
  {
    path: '/login',
    name: 'Login',
    component: () => import('./views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('./views/Register.vue')
  },
  {
    path: '/user/:id/edit',
    name: 'EditProfile',
    component: () => import('./views/EditProfile.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const app = createApp(App)

app.use(router)
app.use(Vant)

app.mount('#app')