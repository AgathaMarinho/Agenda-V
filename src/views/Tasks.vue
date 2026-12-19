<script setup>
import { ref, onMounted } from 'vue'
import { titulo } from '@/components/export'
import Header from '@/components/Header.vue'
import Tarefa from '@/components/Tarefa.vue'
import NovaTarefa from '@/components/NovaTarefa.vue'

titulo.value = 'Tarefas'

const API = import.meta.env.VITE_API_URL
const tarefas = ref([])
const carregando = ref(true)
const erro = ref('')

// Adiciona a tarefa recém-criada no início da lista.
function adicionar(nova) {
  tarefas.value.unshift(nova)
}

// Atualiza na lista a tarefa que acabou de ser editada.
function atualizar(editada) {
  const i = tarefas.value.findIndex(
    (t) => String(t.id) === String(editada.id)
  )

  if (i !== -1) tarefas.value[i] = editada
}

// Remove da lista a tarefa que foi excluída.
function remover(id) {
  tarefas.value = tarefas.value.filter(
    (t) => String(t.id) !== String(id)
  )
}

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
      tarefas.value = (await r.json()).sort(
        (a, b) => Number(b.id) - Number(a.id)
      )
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
  <Header />

  <div class="lista">
    <p v-if="carregando">Carregando...</p>
    <p v-else-if="erro">{{ erro }}</p>

    <template v-else>
      <div class="row g-2">
        <!-- Bloco de criação de tarefa -->
        <div class="col-6 col-md-4">
          <NovaTarefa @criada="adicionar" />
        </div>

        <!-- Lista de tarefas -->
        <div
          v-for="t in tarefas"
          :key="t.id"
          class="col-6 col-md-4"
        >
          <Tarefa
            :id="t.id"
            :titulo="t.titulo"
            :descricao="t.descricao"
            :agendado="t.agendado_para"
            @atualizada="atualizar"
            @excluida="remover"
            @concluida="remover"
          />
        </div>
      </div>

      <p v-if="!tarefas.length" class="mt-3">
        Você ainda não tem tarefas. Clique no bloco com o "+" para criar a primeira.
      </p>
    </template>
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