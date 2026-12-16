<script setup>
import { ref, onMounted } from 'vue'
import { titulo } from '@/components/export'
import Header from '@/components/Header.vue'
import Tarefa from '@/components/Tarefa.vue'

titulo.value = 'Tarefas'

const API = import.meta.env.VITE_API_URL
const tarefas = ref([])
const carregando = ref(true)
const erro = ref('')

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    erro.value = 'Faça login para ver suas tarefas.'
    carregando.value = false
    return
  }

  try {
    const r = await fetch(`${API}/tarefas`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (r.ok) {
      tarefas.value = await r.json()
    } else if (r.status === 401) {
      localStorage.removeItem('token')
      erro.value = 'Sua sessão expirou. Faça login novamente.'
    } else {
      erro.value = 'Não foi possível carregar as tarefas.'
    }
  } catch {
    erro.value = 'Sem conexão com a API.'
  } finally {
    carregando.value = false
  }
})
</script>

<template>
  <MobileMenu v-if="width < 768" />
  <DesktopMenu v-else />

  <Header />

  <div class="lista">
    <p v-if="carregando">Carregando...</p>
    <p v-else-if="erro">{{ erro }}</p>
    <p v-else-if="!tarefas.length">Você ainda não tem tarefas.</p>

    <!-- celular: 2 por linha (col-6) | computador: 3 por linha (col-md-4) -->
    <div v-else class="row g-2">
      <div v-for="t in tarefas" :key="t.id" class="col-6 col-md-4">
        <Tarefa :titulo="t.titulo" :descricao="t.descricao" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.lista {
  width: 100%;
}

@media (min-width: 768px) {
  .lista {
    width: 80%;
    margin: 0 auto;
  }
}
</style>