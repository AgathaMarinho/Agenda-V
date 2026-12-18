
<script setup>
import { ref, watch, onMounted, onActivated } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { titulo } from '@/components/export'

const router = useRouter()
const route = useRoute()
const API = import.meta.env.VITE_API_URL

const signIn = ref(false)
const recuperando = ref(false)
const etapaCodigo = ref(false)

const nome = ref('')
const email = ref('')
const senha = ref('')
const codigo = ref('')
const novaSenha = ref('')
const confirmarSenha = ref('')

const erro = ref('')
const sucesso = ref('')
const carregando = ref(false)

function resetar() {
  signIn.value = false
  recuperando.value = false
  etapaCodigo.value = false

  nome.value = ''
  email.value = ''
  senha.value = ''
  codigo.value = ''
  novaSenha.value = ''
  confirmarSenha.value = ''

  erro.value = ''
  sucesso.value = ''
}

onMounted(resetar)
onActivated(resetar)

watch([signIn, recuperando], ([registrando, recuperacao]) => {
  titulo.value = recuperacao
    ? 'Recuperar senha'
    : registrando
      ? 'Sign-in'
      : 'Login'

  erro.value = ''
  sucesso.value = ''
})

async function chamar(rota, corpo) {
  const r = await fetch(`${API}${rota}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(corpo),
  })

  const dados = await r.json().catch(() => ({}))

  return {
    ok: r.ok,
    status: r.status,
    dados
  }
}

function mensagem(status, cadastro) {
  if (status === 429) {
    return 'Muitas tentativas. Aguarde alguns minutos.'
  }

  if (cadastro && status === 409) {
    return 'Este email já está cadastrado.'
  }

  if (cadastro && status === 400) {
    return 'Dados inválidos. Confira o nome, email e senha (mínimo de 8 caracteres).'
  }

  if (!cadastro && status === 401) {
    return 'Email ou senha incorretos.'
  }

  return 'Algo deu errado. Tente novamente.'
}

async function enviar() {
  if (carregando.value) return

  erro.value = ''
  sucesso.value = ''
  carregando.value = true

  try {
    if (signIn.value) {
      const cadastro = await chamar('/usuarios', {
        nome: nome.value,
        email: email.value,
        senha: senha.value
      })

      if (!cadastro.ok) {
        erro.value = mensagem(cadastro.status, true)
        return
      }
    }

    const login = await chamar('/auth/login', {
      email: email.value,
      senha: senha.value
    })

    if (!login.ok) {
      erro.value = mensagem(login.status, false)
      return
    }

    localStorage.setItem('token', login.dados.token)

    const voltar = route.query.voltar

    const destino =
      typeof voltar === 'string' &&
      voltar.startsWith('/') &&
      !voltar.startsWith('//')
        ? voltar
        : '/'

    router.push(destino)

  } catch {
    erro.value = 'Sem conexão com o servidor. Tente novamente.'

  } finally {
    carregando.value = false
  }
}

async function solicitarCodigo() {
  if (carregando.value) return

  erro.value = ''
  sucesso.value = ''
  carregando.value = true

  try {
    const r = await chamar(
      '/auth/solicitar-recuperacao',
      {
        email: email.value
      }
    )

    if (!r.ok) {
      erro.value =
        r.dados.erro ||
        'Não foi possível solicitar o código.'

      return
    }

    etapaCodigo.value = true

    sucesso.value =
      'Se este email estiver cadastrado, você receberá um código de verificação. Confira também a caixa de spam.'

  } catch {
    erro.value = 'Sem conexão com o servidor. Tente novamente.'

  } finally {
    carregando.value = false
  }
}

async function redefinirSenha() {
  if (carregando.value) return

  erro.value = ''
  sucesso.value = ''

  if (novaSenha.value !== confirmarSenha.value) {
    erro.value = 'As senhas não coincidem.'
    return
  }

  carregando.value = true

  try {
    const r = await chamar(
      '/auth/redefinir-senha',
      {
        email: email.value,
        codigo: codigo.value,
        novaSenha: novaSenha.value
      }
    )

    if (!r.ok) {
      erro.value =
        r.dados.erro ||
        'Não foi possível alterar a senha.'

      return
    }

    sucesso.value =
      'Senha alterada com sucesso! Você já pode entrar com sua nova senha.'

    recuperando.value = false
    etapaCodigo.value = false

    senha.value = ''
    codigo.value = ''
    novaSenha.value = ''
    confirmarSenha.value = ''

  } catch {
    erro.value = 'Sem conexão com o servidor. Tente novamente.'

  } finally {
    carregando.value = false
  }
}

function voltarLogin() {
  recuperando.value = false
  etapaCodigo.value = false

  codigo.value = ''
  novaSenha.value = ''
  confirmarSenha.value = ''

  erro.value = ''
  sucesso.value = ''
}
</script>

<template>
  <div class="container bloco col-10 col-md-6 justify-content-center">

    <!-- LOGIN E CADASTRO -->
    <form
      v-if="!recuperando"
      @submit.prevent="enviar"
    >
      <div v-if="signIn" class="row">
        <label for="nome">Nome:</label>

        <input
          v-model.trim="nome"
          type="text"
          name="Nome"
          id="nome"
          autocomplete="name"
          maxlength="50"
          required
        >
      </div>

      <div class="row">
        <label for="email">Email:</label>

        <input
          v-model.trim="email"
          type="email"
          name="Email"
          id="email"
          autocomplete="email"
          required
        >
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

        <p v-if="signIn">
          * <u>Precisa de pelo menos 8 caracteres</u>
        </p>
      </div>

      <p
        v-if="erro"
        class="erro"
        role="alert"
      >
        <i class="bi bi-exclamation-triangle-fill me-1"></i>
        {{ erro }}
      </p>

      <p
        v-if="sucesso"
        class="sucesso"
        role="status"
      >
        {{ sucesso }}
      </p>

      <div class="row justify-content-center">

        <p v-if="!signIn"></p>

        <div class="col-md-3"></div>

        <button
          v-if="!signIn"
          type="submit"
          :disabled="carregando"
          class="botao d-block text-center col-10 col-md-6"
          id="login"
        >
          <template v-if="carregando">
            Aguarde...
          </template>

          <template v-else>
            <i class="bi bi-box-arrow-in-right me-1"></i>
            Entrar
          </template>
        </button>

        <button
          v-else
          type="submit"
          :disabled="carregando"
          class="botao d-block text-center col-10 col-md-6"
          id="signin"
        >
          <template v-if="carregando">
            Aguarde...
          </template>

          <template v-else>
            <i class="bi bi-person-plus me-1"></i>
            Registrar
          </template>
        </button>

        <div class="col-md-3"></div>
      </div>
    </form>

    <!-- SOLICITAÇÃO DO CÓDIGO -->
    <form
      v-else-if="!etapaCodigo"
      @submit.prevent="solicitarCodigo"
    >
      <h5 class="text-center mb-3">
        Recuperar senha
      </h5>

      <p class="orientacao">
        Informe o email cadastrado na sua conta.
        Enviaremos um código para confirmar sua identidade.
      </p>

      <div class="row">
        <label for="email-recuperacao">
          Email:
        </label>

        <input
          v-model.trim="email"
          id="email-recuperacao"
          type="email"
          autocomplete="email"
          required
        >
      </div>

      <p v-if="erro" class="erro" role="alert">
        {{ erro }}
      </p>

      <p v-if="sucesso" class="sucesso" role="status">
        {{ sucesso }}
      </p>

      <div class="row justify-content-center">
        <button
          type="submit"
          :disabled="carregando"
          class="botao d-block text-center col-10 col-md-6"
        >
          {{ carregando ? 'Enviando...' : 'Enviar código' }}
        </button>
      </div>
    </form>

    <!-- VERIFICAÇÃO E NOVA SENHA -->
    <form
      v-else
      @submit.prevent="redefinirSenha"
    >
      <h5 class="text-center mb-3">
        Verificar código
      </h5>

      <p class="orientacao">
        Digite o código de 6 dígitos enviado para
        {{ email }} e escolha uma nova senha.
      </p>

      <div class="row">
        <label for="codigo">
          Código de verificação:
        </label>

        <input
          v-model.trim="codigo"
          id="codigo"
          type="text"
          inputmode="numeric"
          autocomplete="one-time-code"
          pattern="[0-9]{6}"
          maxlength="6"
          minlength="6"
          required
        >
      </div>

      <div class="row">
        <label for="nova-senha">
          Nova senha:
        </label>

        <input
          v-model="novaSenha"
          id="nova-senha"
          type="password"
          autocomplete="new-password"
          minlength="8"
          maxlength="72"
          required
        >

        <p>
          * <u>Precisa de pelo menos 8 caracteres</u>
        </p>
      </div>

      <div class="row">
        <label for="confirmar-senha">
          Confirme a nova senha:
        </label>

        <input
          v-model="confirmarSenha"
          id="confirmar-senha"
          type="password"
          autocomplete="new-password"
          minlength="8"
          maxlength="72"
          required
        >
      </div>

      <p v-if="erro" class="erro" role="alert">
        {{ erro }}
      </p>

      <p v-if="sucesso" class="sucesso" role="status">
        {{ sucesso }}
      </p>

      <div class="row justify-content-center">
        <button
          type="submit"
          :disabled="carregando"
          class="botao d-block text-center col-10 col-md-6"
        >
          {{ carregando ? 'Alterando...' : 'Alterar senha' }}
        </button>
      </div>

      <div class="row justify-content-center">
        <button
          type="button"
          class="btn btn-link"
          :disabled="carregando"
          @click="solicitarCodigo"
        >
          Enviar outro código
        </button>
      </div>
    </form>

    <!-- NAVEGAÇÃO -->
    <div class="row justify-content-center check">

      <button
        v-if="!recuperando"
        type="button"
        @click="signIn = !signIn"
        class="btn btn-link"
        id="submit"
      >
        {{
          signIn
            ? 'Já tem uma conta? Entre aqui'
            : 'Clique aqui caso não tenha registrado uma conta'
        }}
      </button>

      <button
        v-if="!recuperando && !signIn"
        type="button"
        class="btn btn-link"
        @click="recuperando = true"
      >
        Esqueci minha senha
      </button>

      <button
        v-if="recuperando"
        type="button"
        class="btn btn-link"
        @click="voltarLogin"
      >
        Voltar para o login
      </button>

    </div>
  </div>
</template>

<style scoped>
.row {
  padding-bottom: 1vh;
}

input {
  background: var(--l_gray);
  border-radius: 0 2vh 0 2vh;
  border-color: white;
  height: 4.8vh;
  transition: transform 0.2s;
}

input:hover {
  transform: scale(1.01);
}

button {
  border-style: none;
}

button:disabled {
  opacity: 60%;
  cursor: wait;
}

p {
  color: var(--d_gray);
  opacity: 70%;
  font-size: 1.8vh;
  padding-top: 1vh;
}

.erro {
  color: var(--d_red);
  opacity: 100%;
  font-weight: bold;
}

.sucesso {
  color: var(--d_green);
  opacity: 100%;
  font-weight: bold;
}

.orientacao {
  margin-bottom: 2vh;
}
</style>