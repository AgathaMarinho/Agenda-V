<script setup>
import { ref, computed, onMounted } from 'vue'

const API = import.meta.env.VITE_API_URL // use o nome da variável que cadastrou na Vercel
const horario = new Date().getHours()

function set_turno() {
  if (horario < 5) return 'Boa madrugada'
  if (horario < 12) return 'Bom dia'
  if (horario < 18) return 'Boa tarde'
  if (horario <= 24)return 'Boa noite'
  return 'Olá dobrador do tempo'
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
  nome.value ? `${saudacao}, ${nome.value}! Como você está?` : `${saudacao}! Como você está?`
)
const recom = ref("Realize o login para aproveitar a plataforma")
</script>

<template>
  <main class="container col-10 col-md-8 bloco">
    <p>{{ citacao }}</p>
    <span class="d-block text-end">~ {{ recom }}</span>

    <div class="row g-2 mt-4 justify-content-center">
        <div class="col-md-1"><!-- é só um espaçador--></div>
      <div class="col-12 col-md-5">
        <router-link to="/About" class="botao d-block text-center">
          Informações adicionais
        </router-link>
      </div>
      <div v-if="!nome" class="col-md-1"><!-- é só um espaçador--></div>
      <div v-if="!nome" class="col-12 col-md-4">
        <router-link to="/Login" class="botao d-block text-center">
          Login
        </router-link>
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

span {
  color: var(--d_blue);
}
</style>