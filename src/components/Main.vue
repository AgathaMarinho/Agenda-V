<script setup>
import { ref, computed, onMounted } from 'vue'

const API = import.meta.env.VITE_API_URL // use o nome da variável que cadastrou na Vercel
const horario = new Date().getHours()

function set_turno() {
  if (horario < 5) return 'Boa madrugada'
  if (horario < 12) return 'Bom dia'
  if (horario < 18) return 'Boa tarde'
  if (horario <= 24)return 'Boa noite'
  return 'Boa noite dobrador do tempo, ou melhor dizendo'
}

const saudacao = set_turno()
const nome = ref('')

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) return // ninguém logado

  try {
    const r = await fetch(`${API}/usuarios/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (r.ok) nome.value = (await r.json()).nome
    else if (r.status === 401) localStorage.removeItem('token') // token expirado
  } catch {
    // sem conexão com a API: fica só a saudação
  }
})

const citacao = computed(() =>
  nome.value ? `${saudacao}, ${nome.value}` : saudacao
)
const recom = ref("Realize o login para aproveitar a plataforma")
</script>

<template>
  <main class="container col-10 col-md-8">
    <p>{{ citacao }}</p>
    <span class="d-block text-end">~ {{ recom }}</span>

    <div class="row g-2 mt-4 justify-content-center">
        <div class="col-12 col-md-1"></div>
      <div class="col-12 col-md-5">
        <router-link to="/About" class="botao d-block text-center">
          Informações adicionais
        </router-link>
      </div>
      <div v-if="!nome" class="col-12 col-md-1">
        <!-- é só um espaçador-->
      </div>
      <div v-if="!nome" class="col-12 col-md-4">
        <router-link to="/Login" class="botao d-block text-center">
          Login
        </router-link>
      </div>
      <div class="col-12 col-md-1"></div>
    </div>
  </main>
</template>

<style scoped>
main {
  background: var(--l_gray);
  border-radius: 0 2vh 0 2vh;
  padding: 6vh;
}

p {
  font-weight: bold;
  font-style: italic;
  font-size: 2rem;
}

span {
  color: var(--d_blue);
}

.botao {
  background: var(--d_blue);
  color: white;
  padding: 1vh;
  font-size: 1.2rem;
  font-weight: bold;
  text-decoration: none;
  border-radius: 0 2vh 0 2vh;
  transition: transform 0.2s;
}

.botao:hover {
    transform: scale(1.05);
}
</style>