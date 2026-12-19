<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  id: { type: [String, Number], required: true },
  titulo: { type: String, required: true },
  descricao: { type: String, default: '' },
  agendado: { type: String, default: null },
})

const emit = defineEmits(['atualizada', 'excluida', 'concluida'])

const API = import.meta.env.VITE_API_URL

const dataFormatada = computed(() => {
  if (!props.agendado) return ''

  const d = new Date(props.agendado)
  if (Number.isNaN(d.getTime())) return ''

  return d.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
})

const agora = ref(Date.now())
let relogio = null

onMounted(() => {
  relogio = setInterval(() => {
    agora.value = Date.now()
  }, 30000)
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

// ---------- estado do modal ----------

const aberto = ref(false)
const editando = ref(false)

const eTitulo = ref('')
const eDescricao = ref('')
const eAgendado = ref('')

const erro = ref('')
const salvando = ref(false)
const excluindo = ref(false)
const concluindo = ref(false)
const carregandoLembretes = ref(false)

// ---------- lembretes ----------

const lembretes = ref([])
const lembretesOriginais = ref([])

function novoLembrete() {
  return {
    id: null,
    antecedencia_minutos: 15,
    enviar_email: true,
    enviar_push: false,
  }
}

function adicionarLembrete() {
  lembretes.value.push(novoLembrete())
}

function removerLembrete(index) {
  lembretes.value.splice(index, 1)
}

function formatarAntecedencia(minutos) {
  const valor = Number(minutos)

  if (valor >= 1440 && valor % 1440 === 0) {
    const dias = valor / 1440
    return `${dias} ${dias === 1 ? 'dia' : 'dias'} antes`
  }

  if (valor >= 60 && valor % 60 === 0) {
    const horas = valor / 60
    return `${horas} ${horas === 1 ? 'hora' : 'horas'} antes`
  }

  return `${valor} ${valor === 1 ? 'minuto' : 'minutos'} antes`
}

async function carregarLembretes() {
  carregandoLembretes.value = true

  try {
    const r = await fetch(`${API}/lembretes/tarefa/${props.id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })

    if (r.status === 401) {
      localStorage.removeItem('token')
      throw new Error('Sua sessão expirou. Faça login novamente.')
    }

    if (!r.ok) {
      throw new Error('Não foi possível carregar os lembretes.')
    }

    const dados = await r.json()

    lembretes.value = dados.map((l) => ({
      id: l.id,
      antecedencia_minutos: Number(l.antecedencia_minutos),
      enviar_email: l.enviar_email,
      enviar_push: l.enviar_push,
    }))

    lembretesOriginais.value = lembretes.value.map((l) => ({ ...l }))
  } catch (e) {
    erro.value = e.message || 'Erro ao carregar lembretes.'
  } finally {
    carregandoLembretes.value = false
  }
}

// Salva as alterações dos lembretes no backend.
async function salvarLembretes() {
  const token = localStorage.getItem('token')

  // Se a tarefa ficou sem data, o backend já excluiu seus lembretes.
  if (!eAgendado.value) {
    lembretes.value = []
    lembretesOriginais.value = []
    return
  }

  for (const lembrete of lembretes.value) {
    if (
      !Number.isInteger(Number(lembrete.antecedencia_minutos)) ||
      Number(lembrete.antecedencia_minutos) < 0 ||
      Number(lembrete.antecedencia_minutos) > 525600
    ) {
      throw new Error('Confira a antecedência dos lembretes.')
    }

    if (!lembrete.enviar_email) {
      throw new Error(
        'Selecione o envio por e-mail em todos os lembretes. O envio push ainda não está disponível.'
      )
    }
  }

  const originais = new Map(
    lembretesOriginais.value.map((l) => [String(l.id), l])
  )

  const atuais = new Set(
    lembretes.value
      .filter((l) => l.id !== null)
      .map((l) => String(l.id))
  )

  // Exclui os lembretes removidos.
  for (const original of lembretesOriginais.value) {
    if (!atuais.has(String(original.id))) {
      const r = await fetch(`${API}/lembretes/${original.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!r.ok && r.status !== 404) {
        throw new Error('Não foi possível excluir um lembrete.')
      }
    }
  }

  // Cria novos lembretes e atualiza os existentes.
  for (const lembrete of lembretes.value) {
    const dados = {
      antecedencia_minutos: Number(lembrete.antecedencia_minutos),
      enviar_email: lembrete.enviar_email,
      enviar_push: false,
    }

    if (lembrete.id === null) {
      const r = await fetch(
        `${API}/lembretes/tarefa/${props.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(dados),
        }
      )

      if (!r.ok) {
        const resposta = await r.json().catch(() => ({}))
        throw new Error(resposta.erro || 'Não foi possível criar um lembrete.')
      }

      const criado = await r.json()
      lembrete.id = criado.id
    } else {
      const original = originais.get(String(lembrete.id))

      const mudou =
        !original ||
        Number(original.antecedencia_minutos) !== dados.antecedencia_minutos ||
        original.enviar_email !== dados.enviar_email

      if (mudou) {
        const r = await fetch(`${API}/lembretes/${lembrete.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(dados),
        })

        if (!r.ok) {
          const resposta = await r.json().catch(() => ({}))
          throw new Error(resposta.erro || 'Não foi possível atualizar um lembrete.')
        }
      }
    }
  }

  lembretesOriginais.value = lembretes.value.map((l) => ({ ...l }))
}

// ---------- abrir e fechar ----------

async function abrir() {
  aberto.value = true
  editando.value = false
  erro.value = ''

  await carregarLembretes()
}

const fechar = () => {
  if (!salvando.value && !excluindo.value) {
    aberto.value = false
  }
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

// ---------- edição ----------

function iniciarEdicao() {
  eTitulo.value = props.titulo
  eDescricao.value = props.descricao ?? ''
  eAgendado.value = paraInputLocal(props.agendado)

  erro.value = ''
  editando.value = true
}

// ---------- exclusão da tarefa ----------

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
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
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

// ---------- conclusão da tarefa ----------

// Concluir exclui a tarefa e soma 1 ao contador de conquistas.
async function concluir() {
  if (concluindo.value || excluindo.value) return

  erro.value = ''
  concluindo.value = true

  try {
    const r = await fetch(`${API}/tarefas/${props.id}/concluir`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })

    if (r.ok || r.status === 404) {
      emit('concluida', props.id)
      aberto.value = false
    } else if (r.status === 401) {
      localStorage.removeItem('token')
      erro.value = 'Sua sessão expirou. Faça login novamente.'
    } else {
      erro.value = 'Não foi possível concluir a tarefa. Tente novamente.'
    }
  } catch {
    erro.value = 'Sem conexão com a API.'
  } finally {
    concluindo.value = false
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

    if (r.status === 401) {
      localStorage.removeItem('token')
      throw new Error('Sua sessão expirou. Faça login novamente.')
    }

    if (r.status === 400) {
      throw new Error(
        'Confira os dados: título de 2 a 50 caracteres e descrição de até 1000.'
      )
    }

    if (r.status === 404) {
      throw new Error('Esta tarefa não existe mais. Recarregue a página.')
    }

    if (!r.ok) {
      throw new Error('Não foi possível salvar a tarefa.')
    }

    const atualizada = await r.json()

    // Salva também as alterações dos lembretes.
    await salvarLembretes()

    emit('atualizada', atualizada)
    editando.value = false
  } catch (e) {
    erro.value = e.message || 'Não foi possível salvar. Tente novamente.'
  } finally {
    salvando.value = false
  }
}
</script>

<template>
  <div
    class="a h-100"
    role="button"
    tabindex="0"
    @click="abrir"
    @keydown.enter="abrir"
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

          <!-- Visualização da tarefa -->
          <template v-if="!editando">
            <h4 class="modal-titulo"><u>{{ titulo }}</u></h4>

            <p class="modal-descricao">
              {{ descricao || 'Sem descrição.' }}
            </p>

            <div class="area-lembretes">
              <h5>
                <i class="bi bi-bell me-1"></i>
                Lembretes
              </h5>

              <p v-if="carregandoLembretes">
                Carregando lembretes...
              </p>

              <p v-else-if="!lembretes.length">
                Nenhum lembrete cadastrado.
              </p>

              <ul v-else class="lista-lembretes">
                <li
                  v-for="lembrete in lembretes"
                  :key="lembrete.id"
                >
                  <i class="bi bi-envelope me-1"></i>
                  {{ formatarAntecedencia(lembrete.antecedencia_minutos) }}
                  <span v-if="lembrete.enviar_email">
                    — E-mail
                  </span>
                  <span v-if="lembrete.enviar_push">
                    — Push
                  </span>
                </li>
              </ul>
            </div>

            <div class="modal-rodape">
              <div class="acoes-tarefa">
                <button
                  type="button"
                  class="botao concluir"
                  :disabled="concluindo || excluindo"
                  @click="concluir"
                >
                  <i class="bi bi-check-circle me-1" aria-hidden="true"></i>
                  {{ concluindo ? 'Concluindo...' : 'Concluir' }}
                </button>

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

          <!-- Formulário de edição -->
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

            <!-- Gerenciamento dos lembretes -->
            <div class="area-lembretes">
              <h5>
                <i class="bi bi-bell me-1"></i>
                Lembretes
              </h5>

              <p v-if="carregandoLembretes">
                Carregando lembretes...
              </p>

              <template v-else>
                <div
                  v-for="(lembrete, index) in lembretes"
                  :key="lembrete.id ?? `novo-${index}`"
                  class="lembrete-item"
                >
                  <div class="lembrete-topo">
                    <strong>Lembrete {{ index + 1 }}</strong>

                    <button
                      type="button"
                      class="remover-lembrete"
                      @click="removerLembrete(index)"
                      aria-label="Remover lembrete"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>

                  <label :for="`ed-lembrete-${index}`">
                    Avisar com antecedência (minutos):
                  </label>

                  <input
                    :id="`ed-lembrete-${index}`"
                    v-model.number="lembrete.antecedencia_minutos"
                    type="number"
                    min="0"
                    max="525600"
                    required
                  >

                  <label class="canal-lembrete">
                    <input
                      v-model="lembrete.enviar_email"
                      type="checkbox"
                    >
                    <i class="bi bi-envelope"></i>
                    Enviar por e-mail
                  </label>

                  <p class="dica">
                    {{ formatarAntecedencia(lembrete.antecedencia_minutos) }}
                  </p>
                </div>

                <button
                  type="button"
                  class="adicionar-lembrete"
                  @click="adicionarLembrete"
                >
                  <i class="bi bi-plus-circle me-1"></i>
                  Adicionar lembrete
                </button>

                <p class="dica">
                  Os lembretes serão recalculados automaticamente se a data
                  da tarefa mudar.
                </p>
              </template>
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
                :disabled="salvando || carregandoLembretes"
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

          <p v-if="erro && !editando" class="erro" role="alert">
            {{ erro }}
          </p>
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

/* Modal */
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

.concluir,
.editar,
.excluir {
  border: none;
  font-size: 1rem;
  padding: 1vh 2.5vh;
}

.concluir {
  background: var(--d_green);
}

.concluir:disabled {
  opacity: 60%;
  cursor: wait;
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

/* Formulário */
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

input:not([type="checkbox"]) {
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
  margin: 1vh 0;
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

/* Lembretes */
.area-lembretes {
  margin: 2vh 0;
  padding: 1.5vh;
  background: rgba(203, 203, 203, 0.25);
  border-radius: 0 2vh 0 2vh;
}

.area-lembretes h5 {
  margin-bottom: 1vh;
}

.lista-lembretes {
  padding-left: 2.5vh;
  margin: 1vh 0;
}

.lista-lembretes li {
  margin-bottom: 0.7vh;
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
  border: none;
  cursor: pointer;
}

.canal-lembrete {
  display: flex;
  align-items: center;
  gap: 0.7vh;
  margin-top: 1vh;
}

.canal-lembrete input {
  accent-color: var(--red);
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