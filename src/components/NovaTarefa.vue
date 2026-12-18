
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

const lembretes = ref([])
const tarefaCriadaId = ref(null)
const lembretesSalvos = ref([])

function adicionarLembrete() {
  lembretes.value.push({
    valor: 15,
    unidade: 'minutos',
    email: true,
    push: false,
  })
}

function removerLembrete(index) {
  lembretes.value.splice(index, 1)
}

function converterParaMinutos(lembrete) {
  const valor = Number(lembrete.valor)

  if (!Number.isInteger(valor) || valor < 0) {
    return null
  }

  if (lembrete.unidade === 'horas') return valor * 60
  if (lembrete.unidade === 'dias') return valor * 1440

  return valor
}

const abrir = () => (aberto.value = true)

const fechar = () => {
  if (!enviando.value) aberto.value = false
}

const onEsc = (e) => {
  if (e.key === 'Escape') fechar()
}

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

function limparFormulario() {
  titulo.value = ''
  descricao.value = ''
  agendado.value = ''
  lembretes.value = []
  tarefaCriadaId.value = null
  lembretesSalvos.value = []
  erro.value = ''
}

async function salvarLembretes() {
  const token = localStorage.getItem('token')

  for (let i = 0; i < lembretes.value.length; i++) {
    if (lembretesSalvos.value.includes(i)) continue

    const lembrete = lembretes.value[i]
    const antecedencia = converterParaMinutos(lembrete)

    if (antecedencia === null) {
      throw new Error(`Confira a antecedência do lembrete ${i + 1}.`)
    }

    if (!lembrete.email) {
      throw new Error(
        `Selecione o envio por e-mail no lembrete ${i + 1}.`
      )
    }

    const resposta = await fetch(
      `${API}/lembretes/tarefa/${tarefaCriadaId.value}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          antecedencia_minutos: antecedencia,
          enviar_email: lembrete.email,
          enviar_push: false,
        }),
      }
    )

    if (!resposta.ok) {
      const dados = await resposta.json().catch(() => ({}))
      throw new Error(
        dados.erro || `Não foi possível salvar o lembrete ${i + 1}.`
      )
    }

    lembretesSalvos.value.push(i)
  }
}

async function salvar() {
  if (enviando.value) return

  erro.value = ''
  enviando.value = true

  try {
    const token = localStorage.getItem('token')

    // Se a tarefa já foi criada, tenta salvar somente os lembretes restantes.
    if (!tarefaCriadaId.value) {
      const corpo = {
        titulo: titulo.value.trim(),
        descricao: descricao.value.trim() || undefined,
        agendado_para: agendado.value
          ? new Date(agendado.value).toISOString()
          : undefined,
      }

      if (lembretes.value.length > 0 && !agendado.value) {
        throw new Error(
          'Defina uma data para a tarefa antes de adicionar lembretes.'
        )
      }

      const resposta = await fetch(`${API}/tarefas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(corpo),
      })

      if (resposta.status === 401) {
        localStorage.removeItem('token')
        throw new Error('Sua sessão expirou. Faça login novamente.')
      }

      if (resposta.status === 400) {
        throw new Error(
          'Confira os dados: título de 2 a 50 caracteres e descrição de até 1000.'
        )
      }

      if (!resposta.ok) {
        throw new Error('Não foi possível criar a tarefa.')
      }

      const novaTarefa = await resposta.json()
      tarefaCriadaId.value = novaTarefa.id
    }

    await salvarLembretes()

    emit('criada', {
      id: tarefaCriadaId.value,
      titulo: titulo.value.trim(),
      descricao: descricao.value.trim(),
      agendado_para: agendado.value
        ? new Date(agendado.value).toISOString()
        : null,
    })

    limparFormulario()
    aberto.value = false
  } catch (e) {
    erro.value = e.message || 'Não foi possível concluir a operação.'
    
    // A tarefa já foi criada, então avisa para não duplicá-la.
    if (tarefaCriadaId.value) {
      erro.value =
        'A tarefa já foi criada, mas houve um problema ao salvar os lembretes. Clique em tentar novamente. ' +
        (e.message || '')
    }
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
      <i class="bi bi-plus-lg" aria-hidden="true"></i>
    </span>

    <Teleport to="body">
      <div v-if="aberto" class="overlay" @click.self="fechar">
        <form
          class="modal-tarefa bloco"
          role="dialog"
          aria-modal="true"
          @submit.prevent="salvar"
        >
          <button
            type="button"
            class="fechar"
            @click="fechar"
            aria-label="Fechar"
          >
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>

          <h4 class="modal-titulo"><u>Nova tarefa</u></h4>

          <div class="row">
            <label for="nt-titulo">Título:</label>
            <input
              id="nt-titulo"
              v-model="titulo"
              type="text"
              minlength="2"
              maxlength="50"
              required
              :disabled="!!tarefaCriadaId"
            >
            <p>* <u>De 2 a 50 caracteres</u></p>
          </div>

          <div class="row">
            <label for="nt-descricao">Descrição (opcional):</label>
            <textarea
              id="nt-descricao"
              v-model="descricao"
              rows="4"
              maxlength="1000"
              :disabled="!!tarefaCriadaId"
            ></textarea>
          </div>

          <div class="row">
            <label for="nt-data">Agendar para (opcional):</label>
            <input
              id="nt-data"
              v-model="agendado"
              type="datetime-local"
              :disabled="!!tarefaCriadaId"
            >
          </div>

          <div class="lembretes-area">
            <h5><i class="bi bi-bell"></i> Lembretes</h5>

            <p>
              Configure quando deseja receber os avisos da tarefa.
            </p>

            <div
              v-for="(lembrete, index) in lembretes"
              :key="index"
              class="lembrete-item"
            >
              <div class="lembrete-topo">
                <strong>Lembrete {{ index + 1 }}</strong>

                <button
                  type="button"
                  class="remover-lembrete"
                  aria-label="Remover lembrete"
                  :disabled="!!tarefaCriadaId"
                  @click="removerLembrete(index)"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </div>

              <label :for="`nt-antecedencia-${index}`">
                Avisar com antecedência:
              </label>

              <div class="antecedencia">
                <input
                  :id="`nt-antecedencia-${index}`"
                  v-model.number="lembrete.valor"
                  type="number"
                  min="0"
                  max="525600"
                  required
                  :disabled="!!tarefaCriadaId"
                >

                <select
                  v-model="lembrete.unidade"
                  :disabled="!!tarefaCriadaId"
                >
                  <option value="minutos">Minutos</option>
                  <option value="horas">Horas</option>
                  <option value="dias">Dias</option>
                </select>
              </div>

              <div class="canal">
                <label>
                  <input
                    v-model="lembrete.email"
                    type="checkbox"
                    :disabled="!!tarefaCriadaId"
                  >
                  <i class="bi bi-envelope"></i>
                  E-mail
                </label>

                <label class="push-indisponivel">
                  <input type="checkbox" disabled>
                  <i class="bi bi-bell"></i>
                  Push (em breve)
                </label>
              </div>
            </div>

            <button
              v-if="!tarefaCriadaId"
              type="button"
              class="adicionar-lembrete"
              @click="adicionarLembrete"
            >
              <i class="bi bi-plus-circle"></i>
              Adicionar lembrete
            </button>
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
              :disabled="enviando"
              class="botao d-block text-center col-10 col-md-6"
            >
              <template v-if="enviando">Salvando...</template>
              <template v-else-if="tarefaCriadaId">
                <i class="bi bi-arrow-repeat me-1"></i>
                Tentar novamente
              </template>
              <template v-else>
                <i class="bi bi-check-lg me-1"></i>
                Salvar
              </template>
            </button>
          </div>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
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

.mais i {
  font-size: 2.8rem;
  line-height: 1;
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2vh;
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

.row {
  padding-bottom: 1vh;
}

input:not([type="checkbox"]),
textarea,
select {
  background: var(--l_gray);
  border-radius: 0 2vh 0 2vh;
  border: 1px solid white;
  transition: transform 0.2s;
}

input:not([type="checkbox"]) {
  height: 4.8vh;
}

textarea {
  min-height: 12vh;
  padding: 1vh;
  resize: vertical;
}

input:hover,
textarea:hover,
select:hover {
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
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;
}

.lembretes-area {
  margin: 2vh 0;
  padding: 1.5vh;
  background: rgba(203, 203, 203, 0.25);
  border-radius: 0 2vh 0 2vh;
}

.lembretes-area h5 {
  margin-bottom: 0.5vh;
}

.lembrete-item {
  padding: 1.5vh;
  margin-top: 1.5vh;
  background: rgba(203, 203, 203, 0.4);
  border-radius: 0 1.5vh 0 1.5vh;
}

.lembrete-topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1vh;
}

.remover-lembrete {
  color: var(--red);
  background: none;
  font-size: 1.1rem;
}

.antecedencia {
  display: flex;
  gap: 1vh;
  margin: 0.5vh 0 1vh;
}

.antecedencia input {
  width: 35%;
  padding: 0.5vh;
}

.antecedencia select {
  flex: 1;
  min-width: 0;
}

.canal {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5vh;
}

.canal label {
  display: flex;
  align-items: center;
  gap: 0.5vh;
}

.canal input[type="checkbox"] {
  accent-color: var(--red);
}

.push-indisponivel {
  opacity: 0.55;
}

.adicionar-lembrete {
  margin-top: 1.5vh;
  padding: 0.8vh 1.2vh;
  background: none;
  color: var(--d_gray);
  border: 1px solid var(--d_gray);
  border-radius: 0 1vh 0 1vh;
  cursor: pointer;
}

.adicionar-lembrete:hover {
  background: rgba(203, 203, 203, 0.5);
}
</style>
