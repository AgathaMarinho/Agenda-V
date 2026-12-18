<script setup>
import { ref, watch, onMounted, onActivated } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { titulo } from '@/components/export'

const router = useRouter()
const route = useRoute()
const API = import.meta.env.VITE_API_URL // mesmo nome da variável cadastrada na Vercel

const signIn = ref(false) // false = entrar | true = registrar
const nome = ref('')
const email = ref('')
const senha = ref('')
const erro = ref('')
const carregando = ref(false)

function resetar() {
  signIn.value = false
  nome.value = ''
  email.value = ''
  senha.value = ''
  erro.value = ''
}

// Executa toda vez que o componente é criado na tela
onMounted(resetar)
// Executa toda vez que o componente volta de um cache (<KeepAlive>)
onActivated(resetar)

// Muda o título da página e limpa o erro ao alternar entre entrar e registrar
watch(signIn, (registrando) => {
  titulo.value = registrando ? 'Sign-in' : 'Login'
  erro.value = ''
}, { immediate: true })

async function chamar(rota, corpo) {
  const r = await fetch(`${API}${rota}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  })
  const dados = await r.json().catch(() => ({}))
  return { ok: r.ok, status: r.status, dados }
}

function mensagem(status, cadastro) {
  if (status === 429) return 'Muitas tentativas. Aguarde alguns minutos.'
  if (cadastro && status === 409) return 'Este email já está cadastrado.'
  if (cadastro && status === 400) {
    return 'Dados inválidos. Confira o nome (2 a 50 caracteres), o email e a senha (mínimo de 8).'
  }
  if (!cadastro && status === 401) return 'Email ou senha incorretos.'
  return 'Algo deu errado. Tente novamente.'
}

async function enviar() {
  if (carregando.value) return
  erro.value = ''
  carregando.value = true

  try {
    if (signIn.value) {
      const cadastro = await chamar('/usuarios', {
        nome: nome.value,
        email: email.value,
        senha: senha.value,
      })
      if (!cadastro.ok) {
        erro.value = mensagem(cadastro.status, true)
        return
      }
    }

    // depois de registrar, já entra automaticamente
    const login = await chamar('/auth/login', { email: email.value, senha: senha.value })
    if (!login.ok) {
      erro.value = mensagem(login.status, false)
      return
    }

    localStorage.setItem('token', login.dados.token)

    // volta para a página que exigiu login (ex.: /Tasks); só aceita caminhos internos
    const voltar = route.query.voltar
    const destino =
      typeof voltar === 'string' && voltar.startsWith('/') && !voltar.startsWith('//') ? voltar : '/'
    router.push(destino)
  } catch {
    erro.value = 'Sem conexão com o servidor. Tente novamente.'
  } finally {
    carregando.value = false
  }
}
</script>

<template>
    <div class="container bloco col-10 col-md-6 justify-content-center">
        <form @submit.prevent="enviar">
            <div v-if="signIn" class="row">
                <label for="nome">Nome:</label>
                <input v-model.trim="nome" type="text" name="Nome" id="nome" autocomplete="name" maxlength="50" required>
            </div>
            <div class="row">
                <label for="email">Email:</label>
                <input v-model.trim="email" type="email" name="Email" id="email" autocomplete="email" required>
            </div>
            <div class="row">
                <label for="senha">Senha:</label>
                <input
                    v-model="senha"
                    type="password"
                    name="Senha"
                    id="senha"
                    :autocomplete="signIn ? 'new-password' : 'current-password'"
                    :minlength="signIn ? 8 : undefined"
                    maxlength="72"
                    required
                >
                <p v-if="signIn">* <u>Precisa de pelo menos 8 caracteres</u></p>
            </div>

            <p v-if="erro" class="erro" role="alert">
              <i class="bi bi-exclamation-triangle-fill me-1"></i>{{ erro }}
            </p>

            <div class="row justify-content-center">
                <p v-if="!signIn"><!-- só pra manter o espaçamento--></p>
                <div class="col-md-3"></div>
                <button v-if="!signIn" type="submit" :disabled="carregando" class="botao d-block text-center col-10 col-md-6" id="login">
                  <template v-if="carregando">Aguarde...</template>
                  <template v-else><i class="bi bi-box-arrow-in-right me-1"></i>Entrar</template>
                </button>
                <button v-else type="submit" :disabled="carregando" class="botao d-block text-center col-10 col-md-6" id="signin">
                  <template v-if="carregando">Aguarde...</template>
                  <template v-else><i class="bi bi-person-plus me-1"></i>Registrar</template>
                </button>
                <div class="col-md-3"></div>
            </div>
        </form>
        <div class="row justify-content-center check">
            <button type="button" @click="signIn = !signIn" class="btn btn-link" id="submit">
                {{ signIn ? 'Já tem uma conta? Entre aqui' : 'Clique aqui caso não tenha registrado uma conta' }}
            </button>
            <button v-if="!signIn" type="button" class="btn btn-link">Esqueci minha senha</button> <!-- falta fazer essa parte funcionar -->
        </div>
    </div>
</template>

<style scoped>

.row{
    padding-bottom: 1vh;
}

input{
    background: var(--l_gray);
    border-radius: 0 2vh 0 2vh;
    border-color: white;
    height: 4.8vh;
    transition: transform 0.2s;
}

input:hover{
    transform: scale(1.01);
}

button{
    border-style: none;
}

button:disabled{
    opacity: 60%;
    cursor: wait;
}

p{
    color: var(--d_gray);
    opacity: 70%;
    font-size: 1.8vh;
    padding-top: 1vh;
}

.erro{
    color: var(--d_red);
    opacity: 100%;
    font-weight: bold;
}
</style>