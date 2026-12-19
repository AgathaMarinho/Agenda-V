import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import About from '@/views/About.vue'
import Tasks from '@/views/Tasks.vue'
import Login from '@/views/Login.vue'
import Matriz from '@/views/Matriz.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/about',
      name: 'about',
      component: About
    },
    {
      path: '/tasks',
      name: 'tasks',
      component: Tasks,
      meta: { exigeLogin: true }
    },
    {
      path: '/matriz',
      name: 'matriz',
      component: Matriz,
      meta: { exigeLogin: true }
    },
    {
      path: '/login',
      name: 'login',
      component: Login
    }
  ],
})

router.beforeEach((to) => {
  const logado = !!localStorage.getItem('token')

  if (to.meta.exigeLogin && !logado) {
    alert('Você precisa fazer login para acessar esta página.')
    return { path: '/Login', query: { voltar: to.fullPath } }
  } 
})

export default router