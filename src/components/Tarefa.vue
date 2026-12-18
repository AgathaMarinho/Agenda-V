<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  id: { type: [String, Number], required: true },
  titulo: { type: String, required: true },
  descricao: { type: String, default: '' },
  agendado: { type: String, default: null },
})

const emit = defineEmits(['atualizada', 'excluida'])

const API = import.meta.env.VITE_API_URL

const dataFormatada = computed(() => {
  if (!props.agendado) return ''
  const d = new Date(props.agendado)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  })
})

const agora = ref(Date.now())
let relogio = null

onMounted(() => {
  relogio = setInterval(() => (agora.value = Date.now()), 30_000)
})

const atrasada = computed(() => {
  if (!props.agendado) return false
  const d = new Date(props.agendado)
  return !Number.isNaN(d.getTime()) && d.getTime() < agora.value
})

function paraInputLocal(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''

  const p = (n) => String(n).padStart(2, '0')

  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

const aberto = ref(false)

// ---------- edição ----------
const editando = ref(false)
const eTitulo = ref('')
const eDescricao = ref('')
const eAgendado = ref('')
const erro = ref('')
const salvando = ref(false)
const excluindo = ref(false)

function iniciarEdicao() {
  eTitulo.value = props.titulo
  eDescricao.value = props.descricao ?? ''
  eAgendado.value = paraInputLocal(props.agendado)
  erro.value = ''
  editando.value = true
}

// ---------- exclusão ----------
async function excluir() {
  if (excluindo.value) return

  const confirmou = window.confirm(
    `Tem certeza de que deseja excluir a tarefa "${props.titulo}"?`
  )

  if (!confirmou) return

  erro.value = ''
  excluindo.value = true

  try {
    const r = await fetch(`${API}/tarefas/${props.id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })

    if (r.ok || r.status === 404) {
      emit('excluida', props.id)
      aberto.value = false
    } else if (r.status === 401) {
      localStorage.removeItem('token')
      erro.value = 'Sua sessão expirou. Faça login novamente.'
    } else {
      erro.value = 'Não foi possível excluir a tarefa. Tente novamente.'
    }
  } catch {
    erro.value = 'Sem conexão com a API.'
  } finally {
    excluindo.value = false
  }
}

// ---------- salvar edição ----------
async function salvar() {
  if (salvando.value) return

  erro.value = ''
  salvando.value = true

  try {
    const r = await fetch(`${API}/tarefas/${props.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        titulo: eTitulo.value.trim(),
        descricao: eDescricao.value.trim() || null,
        agendado_para: eAgendado.value
          ? new Date(eAgendado.value).toISOString()
          : null,
      }),
    })

    if (r.ok) {
      emit('atualizada', await r.json())
      editando.value = false
    } else if (r.status === 400) {
      erro.value = 'Confira os dados: título de 2 a 50 caracteres e descrição de até 1000.'
    } else if (r.status === 401) {
      localStorage.removeItem('token')
      erro.value = 'Sua sessão expirou. Faça login novamente.'
    } else if (r.status === 404) {
      erro.value = 'Esta tarefa não existe mais. Recarregue a página.'
    } else {
      erro.value = 'Não foi possível salvar. Tente novamente.'
    }
  } catch {
    erro.value = 'Sem conexão com a API.'
  } finally {
    salvando.value = false
  }
}

const fechar = () => {
  if (!salvando.value && !excluindo.value) aberto.value = false
}

const onEsc = (e) => {
  if (e.key === 'Escape') fechar()
}

watch(aberto, (v) => {
  if (v) {
    window.addEventListener('keydown', onEsc)
    document.body.style.overflow = 'hidden'
  } else {
    editando.value = false
    window.removeEventListener('keydown', onEsc)
    document.body.style.overflow = ''
  }
})

onBeforeUnmount(() => {
  clearInterval(relogio)
  window.removeEventListener('keydown', onEsc)
  document.body.style.overflow = ''
})
</script>

<template>
  <div
    class="a h-100"
    role="button"
    tabindex="0"
    @click="aberto = true"
    @keydown.enter="aberto = true"
  >
    <h4 class="titulo"><u>{{ titulo }}</u></h4>

    <p class="descricao">{{ descricao }}</p>

    <small
      class="data"
      :class="{ atrasada }"
      :title="dataFormatada && `Agendado para ${dataFormatada}`"
    >
      <template v-if="dataFormatada">
        <i class="bi bi-calendar-event me-1" aria-hidden="true"></i>
        {{ dataFormatada }}
      </template>
    </small>

    <Teleport to="body">
      <div
        v-if="aberto"
        class="overlay"
        @click.self="!editando && fechar()"
      >
        <div class="modal-tarefa" role="dialog" aria-modal="true">
          <button
            type="button"
            class="fechar"
            @click="fechar"
            aria-label="Fechar"
          >
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>

          <!-- visualização da tarefa -->
          <template v-if="!editando">
            <h4 class="modal-titulo"><u>{{ titulo }}</u></h4>

            <p class="modal-descricao">
              {{ descricao || 'Sem descrição.' }}
            </p>

            <div class="modal-rodape">
              <div class="acoes-tarefa">
                <button
                  type="button"
                  class="botao editar"
                  @click="iniciarEdicao"
                >
                  <i class="bi bi-pencil-square me-1" aria-hidden="true"></i>
                  Editar
                </button>

                <button
                  type="button"
                  class="botao excluir"
                  :disabled="excluindo"
                  @click="excluir"
                >
                  <i class="bi bi-trash me-1" aria-hidden="true"></i>
                  {{ excluindo ? 'Excluindo...' : 'Excluir' }}
                </button>
              </div>

              <span
                v-if="dataFormatada"
                class="modal-data"
                :class="{ atrasada }"
              >
                <i class="bi bi-calendar-event me-1" aria-hidden="true"></i>
                Agendado para {{ dataFormatada }}
              </span>
            </div>
          </template>

          <!-- formulário de edição -->
          <form v-else @submit.prevent="salvar">
            <h4 class="modal-titulo"><u>Editar tarefa</u></h4>

            <div class="row">
              <label for="ed-titulo">Título:</label>
              <input
                id="ed-titulo"
                v-model="eTitulo"
                type="text"
                minlength="2"
                maxlength="50"
                required
              >
              <p class="dica">* <u>De 2 a 50 caracteres</u></p>
            </div>

            <div class="row">
              <label for="ed-descricao">Descrição (opcional):</label>
              <textarea
                id="ed-descricao"
                v-model="eDescricao"
                rows="4"
                maxlength="1000"
              ></textarea>
            </div>

            <div class="row">
              <label for="ed-data">Agendar para (opcional):</label>
              <input
                id="ed-data"
                v-model="eAgendado"
                type="datetime-local"
              >
            </div>

            <p v-if="erro" class="erro" role="alert">
              <i
                class="bi bi-exclamation-triangle-fill me-1"
                aria-hidden="true"
              ></i>
              {{ erro }}
            </p>

            <div class="row justify-content-center">
              <button
                type="submit"
                :disabled="salvando"
                class="botao d-block text-center col-10 col-md-6"
              >
                <template v-if="salvando">Salvando...</template>
                <template v-else>
                  <i class="bi bi-check-lg me-1" aria-hidden="true"></i>
                  Salvar
                </template>
              </button>
            </div>

            <div class="row justify-content-center">
              <button
                type="button"
                class="btn btn-link"
                :disabled="salvando"
                @click="editando = false"
              >
                <i class="bi bi-x-circle me-1" aria-hidden="true"></i>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.a {
  background: var(--l_gray);
  border-radius: 0 2vh 0 2vh;
  padding: 3vh 2vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  overflow-wrap: anywhere;
  cursor: pointer;
}

@media (min-width: 768px) {
  .a {
    padding: 6vh;
  }
}

.titulo {
  --linhas: 2;
  line-height: 1.2em;
  height: calc(var(--linhas) * 1.2em);
  margin: 0;
  text-align: center;

  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--linhas);
  line-clamp: var(--linhas);
  overflow: hidden;
}

.descricao {
  --linhas: 3;
  line-height: 1.4em;
  height: calc(var(--linhas) * 1.4em);
  margin: 0;
  text-align: left;

  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--linhas);
  line-clamp: var(--linhas);
  overflow: hidden;
}

@media (min-width: 768px) {
  .descricao {
    --linhas: 6;
  }
}

.data {
  align-self: flex-end;
  margin-top: auto;
  min-height: 1.2em;
  font-size: 0.75rem;
  line-height: 1.2em;
  opacity: 0.75;
  white-space: nowrap;
}

.atrasada {
  color: var(--d_red);
  opacity: 1;
  font-weight: bold;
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
  background: var(--l_gray, #eee);
  border-radius: 0 2vh 0 2vh;
  padding: 5vh 3vh 3vh;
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

.modal-descricao {
  text-align: left;
  margin: 0;
  white-space: pre-wrap;
}

.modal-rodape {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2vh;
  margin-top: 2vh;
}

.modal-data {
  margin-left: auto;
  text-align: right;
  font-size: 1.1rem;
  opacity: 0.8;
}

.acoes-tarefa {
  display: flex;
  flex-wrap: wrap;
  gap: 1vh;
}

.editar,
.excluir {
  border: none;
  font-size: 1rem;
  padding: 1vh 2.5vh;
}

.excluir {
  background: var(--red);
}

.excluir:hover {
  background: var(--red);
}

.excluir:disabled {
  opacity: 60%;
  cursor: wait;
}

/* Formulário de edição */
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

form .botao {
  border-style: none;
}

form button:disabled {
  opacity: 60%;
  cursor: wait;
}

.dica {
  color: var(--d_gray);
  opacity: 70%;
  font-size: 1.8vh;
  padding-top: 1vh;
  margin: 0;
}

.erro {
  color: var(--d_red);
  font-weight: bold;
  font-size: 1.8vh;
  margin: 0 0 1vh;
}

.fechar {
  position: absolute;
  top: 1vh;
  right: 1.5vh;
  background: none;
  border: none;
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;
}
</style>