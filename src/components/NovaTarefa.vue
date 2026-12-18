<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'

const emit = defineEmits(['criada'])

const API = import.meta.env.VITE_API_URL

const aberto = ref(false)
const titulo = ref('')
const descricao = ref('')
const agendado = ref('')
const erro = ref('')
const enviando = ref(false)

const abrir = () => (aberto.value = true)
const fechar = () => {
  if (!enviando.value) aberto.value = false
}
const onEsc = (e) => {
  if (e.key === 'Escape') fechar()
}

// Ao abrir: escuta o Esc e trava o scroll da página. Ao fechar: desfaz.
watch(aberto, (v) => {
  if (v) {
    erro.value = ''
    window.addEventListener('keydown', onEsc)
    document.body.style.overflow = 'hidden'
  } else {
    window.removeEventListener('keydown', onEsc)
    document.body.style.overflow = ''
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onEsc)
  document.body.style.overflow = ''
})

async function salvar() {
  if (enviando.value) return
  erro.value = ''
  enviando.value = true

  try {
    // campos vazios ficam undefined e não são enviados
    const corpo = {
      titulo: titulo.value.trim(),
      descricao: descricao.value.trim() || undefined,
      agendado_para: agendado.value ? new Date(agendado.value).toISOString() : undefined,
    }

    const r = await fetch(`${API}/tarefas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(corpo),
    })

    if (r.status === 201) {
      emit('criada', await r.json())
      titulo.value = ''
      descricao.value = ''
      agendado.value = ''
      aberto.value = false
    } else if (r.status === 400) {
      erro.value = 'Confira os dados: título de 2 a 50 caracteres e descrição de até 1000.'
    } else if (r.status === 401) {
      localStorage.removeItem('token')
      erro.value = 'Sua sessão expirou. Faça login novamente.'
    } else {
      erro.value = 'Não foi possível criar a tarefa. Tente novamente.'
    }
  } catch {
    erro.value = 'Sem conexão com a API.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div
    class="nova h-100"
    role="button"
    tabindex="0"
    aria-label="Adicionar tarefa"
    @click="abrir"
    @keydown.enter="abrir"
  >
    <span class="mais">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </span>

    <Teleport to="body">
      <div v-if="aberto" class="overlay" @click.self="fechar">
        <form class="modal-tarefa bloco" role="dialog" aria-modal="true" @submit.prevent="salvar">
          <button type="button" class="fechar" @click="fechar" aria-label="Fechar">&times;</button>
          <h4 class="modal-titulo"><u>Nova tarefa</u></h4>

          <div class="row">
            <label for="nt-titulo">Título:</label>
            <input id="nt-titulo" v-model="titulo" type="text" minlength="2" maxlength="50" required>
            <p>* <u>De 2 a 50 caracteres</u></p>
          </div>
          <div class="row">
            <label for="nt-descricao">Descrição (opcional):</label>
            <textarea id="nt-descricao" v-model="descricao" rows="4" maxlength="1000"></textarea>
          </div>
          <div class="row">
            <label for="nt-data">Agendar para (opcional):</label>
            <input id="nt-data" v-model="agendado" type="datetime-local">
          </div>

          <p v-if="erro" class="erro" role="alert">{{ erro }}</p>

          <div class="row justify-content-center">
            <button type="submit" :disabled="enviando" class="botao d-block text-center col-10 col-md-6">
              {{ enviando ? 'Salvando...' : 'Salvar' }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
/* Bloco "+" : mesmo formato dos cards, mas translúcido */
.nova {
  background: rgba(203, 203, 203, 0.35);
  border-radius: 0 2vh 0 2vh;
  min-height: 12rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.nova:hover {
  background: rgba(203, 203, 203, 0.55);
  transform: scale(1.02);
}

.mais {
  width: 5rem;
  height: 5rem;
  border: 0.3rem solid white;
  border-radius: 50%;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mais svg {
  width: 60%;
  height: 60%;
}

/* ---------- Modal ---------- */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2vh 2vh;
  z-index: 4;
}

.modal-tarefa {
  position: relative;
  width: 100%;
  max-width: 600px;
  max-height: 85vh;
  overflow-y: auto;
  overflow-wrap: anywhere;
}

.modal-titulo {
  text-align: center;
  margin: 0 0 2vh;
}

/* ---- mesmo estilo do formulário de login ---- */
.row {
  padding-bottom: 1vh;
}

input,
textarea {
  background: var(--l_gray);
  border-radius: 0 2vh 0 2vh;
  border-color: white;
  transition: transform 0.2s;
}

input {
  height: 4.8vh;
}

textarea {
  min-height: 12vh;
  padding: 1vh;
  resize: vertical;
}

input:hover,
textarea:hover {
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
  margin: 0;
}

.erro {
  color: var(--d_red);
  opacity: 100%;
  font-weight: bold;
}

.fechar {
  position: absolute;
  top: 1vh;
  right: 1.5vh;
  background: none;
  border: none;
  font-size: 2rem;
  line-height: 1;
  cursor: pointer;
}
</style>