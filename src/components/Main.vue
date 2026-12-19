<script setup>
import { ref, computed, onMounted } from 'vue'

const API = import.meta.env.VITE_API_URL 
const horario = new Date().getHours()
const smallTalkChance = ['Como você está?', 'Começou algo novo ultimamente?', 'Tudo vai dar certo!', 'Com o tempo você pega o ritmo.']

function set_turno() {
  if (horario < 5) {
    return 'Boa madrugada'
  } else if (horario < 12) {
    return 'Bom dia'
  } else if (horario < 18) {
    return 'Boa tarde'
  } else if (horario <= 24) {
    return 'Boa noite'
  } else return 'Olá dobrador do tempo'
}

function smallTalk_RND(){
  return Math.floor(Math.random() * smallTalkChance.length)
}

const saudacao = set_turno()
const nome = ref('')
const logado = ref(!!localStorage.getItem('token'))
const concluidas = ref(0)
const smallTalk = smallTalkChance[smallTalk_RND()]

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) return // ninguém logado

  try {
    const r = await fetch(`${API}/usuarios/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (r.ok) {
      const u = await r.json()
      nome.value = u.nome
      concluidas.value = u.tarefas_concluidas ?? 0
    }
    else if (r.status === 401) { // token expirado
      localStorage.removeItem('token')
      logado.value = false
    }
  } catch {
    // sem conexão com a API: fica só a saudação
  }
})

function sair() {
  localStorage.removeItem('token')
  logado.value = false
  nome.value = ''
  concluidas.value = 0
}

const citacao = computed(() =>
  nome.value ? `${saudacao}, ${nome.value}! ${smallTalk}` : `${saudacao}! ${smallTalk}`
)
const olaDenovo = computed(() =>
  `~ Bem vinde novamente, ${nome.value}!`
)
</script>

<template>
  <main class="container col-10 col-md-8 bloco">
    <p>{{ citacao }}</p>
    <span v-if="!logado" class="d-block text-end"><u>~ Realize o login para aproveitar a plataforma</u></span>
    <span v-if="logado && nome" class="d-block text-end">{{ olaDenovo }}</span>

    <div v-if="logado && nome" class="conquista" role="status">
      <i class="bi bi-trophy-fill" aria-hidden="true"></i>
      <span class="numero">{{ concluidas }}</span>
      <span class="rotulo">{{ concluidas === 1 ? 'tarefa concluída' : 'tarefas concluídas' }}</span>
    </div>

    <div class="row g-2 mt-4 justify-content-center">
        <div class="col-md-1"><!-- é só um espaçador--></div>

        <div class="col-12 col-md-5">
          <router-link to="/About" class="botao d-block text-center">
            Informações adicionais
          </router-link>
        </div>

        <div class="col-md-1"><!-- é só um espaçador--></div>

        <div v-if="!logado" class="col-12 col-md-4">
          <router-link to="/Login" class="botao d-block text-center">
            Login
          </router-link>
        </div>

        <div v-else class="col-12 col-md-4">
          <button type="button" class="botao d-block text-center w-100" @click="sair">
            <i class="bi bi-box-arrow-right me-1"></i>
            Sair
          </button>
        </div>

        <div class="col-md-1"><!-- é só um espaçador--></div>
    </div>
  </main>
</template>

<style scoped>

p {
  font-weight: bold;
  font-style: italic;
  font-size: 2rem;
}

.botao{ /* por algum motivo o botão só fica branco assim, mesmo estando no mais.css */
  color: white;
}

.conquista {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.2vh;
  margin-top: 3vh;
  padding: 1.5vh 2vh;
  background: var(--d_blue);
  border-radius: 0 2vh 0 2vh;
  color: white;
}

.conquista .bi {
  font-size: 2rem;
  color: var(--yellow);
}

.conquista .numero {
  font-size: 2rem;
  font-weight: bold;
  color: white;
}

.conquista .rotulo {
  font-size: 1.1rem;
  color: white;
}

button.botao {
  border: none;
}

span {
  color: var(--d_blue);
}
</style>