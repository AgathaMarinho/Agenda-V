<script setup>
import { ref, computed, onMounted } from 'vue'
import { titulo } from '@/components/export'
import Header from '@/components/Header.vue'

titulo.value = 'Matriz'

const API = import.meta.env.VITE_API_URL

// "pasta" = valor guardado em tarefa.quadrante ('' = caixa de entrada, sem quadrante)
const PASTAS = [
  { id: 'fazer',    nome: 'Fazer agora', dica: 'Importante e urgente',            cor: 'var(--d_red)' },
  { id: 'agendar',  nome: 'Agendar',     dica: 'Importante, não urgente',         cor: 'var(--d_green)' },
  { id: 'delegar',  nome: 'Delegar',     dica: 'Urgente, não importante',         cor: 'var(--d_orange)' },
  { id: 'eliminar', nome: 'Eliminar',    dica: 'Nem importante, nem urgente',     cor: 'var(--gray)' },
]
const ENTRADA = { id: '', nome: 'Não classificadas', dica: 'Arraste para uma pasta', cor: 'var(--d_blue)' }

const tarefas = ref([])
const carregando = ref(true)
const erro = ref('')
const aviso = ref('')

const arrastando = ref(null) // id da tarefa em movimento
const alvo = ref(null)       // pasta sob o cursor ('' é válido, por isso null = nenhuma)

const porPasta = (id) =>
  computed(() => tarefas.value.filter((t) => (t.quadrante ?? '') === id))

const listas = {
  '': porPasta(''),
  fazer: porPasta('fazer'),
  agendar: porPasta('agendar'),
  delegar: porPasta('delegar'),
  eliminar: porPasta('eliminar'),
}

function dataFormatada(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

const atrasada = (iso) => !!iso && new Date(iso).getTime() < Date.now()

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
      tarefas.value = (await r.json()).sort((a, b) => Number(b.id) - Number(a.id))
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

// Move a tarefa na hora e desfaz se o servidor recusar.
async function mover(id, destino) {
  const t = tarefas.value.find((x) => String(x.id) === String(id))
  if (!t || (t.quadrante ?? '') === destino) return

  const anterior = t.quadrante ?? null
  t.quadrante = destino || null
  aviso.value = ''

  try {
    const r = await fetch(`${API}/tarefas/${t.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ quadrante: destino || null }),
    })

    if (!r.ok) throw new Error(String(r.status))
  } catch (e) {
    t.quadrante = anterior
    aviso.value =
      e.message === '401'
        ? 'Sua sessão expirou. Faça login novamente.'
        : 'Não foi possível mover a tarefa. Tente novamente.'
  }
}

function iniciarArraste(ev, t) {
  arrastando.value = t.id
  ev.dataTransfer.effectAllowed = 'move'
  ev.dataTransfer.setData('text/plain', String(t.id)) // Firefox exige algum dado
}

function fimArraste() {
  arrastando.value = null
  alvo.value = null
}

function soltar(ev, pasta) {
  const id = ev.dataTransfer.getData('text/plain') || arrastando.value
  fimArraste()
  if (id) mover(id, pasta)
}
</script>

<template>
  <Header />

  <div class="matriz">
    <p v-if="carregando">Carregando...</p>
    <p v-else-if="erro">{{ erro }}</p>

    <template v-else>
      <p v-if="aviso" class="aviso" role="alert">
        <i class="bi bi-exclamation-triangle-fill me-1"></i>{{ aviso }}
      </p>

      <p v-if="!tarefas.length">
        Você ainda não tem tarefas. Crie algumas na aba de tarefas para organizá-las aqui.
      </p>

      <template v-else>
        <!-- Caixa de entrada: tarefas ainda sem quadrante -->
        <section
          class="pasta entrada"
          :class="{ alvo: alvo === ENTRADA.id }"
          :style="{ '--cor': ENTRADA.cor }"
          @dragover.prevent="alvo = ENTRADA.id"
          @dragleave="alvo = null"
          @drop.prevent="soltar($event, ENTRADA.id)"
        >
          <h5><i class="bi bi-inbox me-1"></i>{{ ENTRADA.nome }}
            <span class="contagem">{{ listas[''].value.length }}</span>
          </h5>
          <small>{{ ENTRADA.dica }}</small>

          <div class="cartoes">
            <article
              v-for="t in listas[''].value"
              :key="t.id"
              class="cartao"
              :class="{ movendo: arrastando === t.id }"
              draggable="true"
              @dragstart="iniciarArraste($event, t)"
              @dragend="fimArraste"
            >
              <strong class="nome">{{ t.titulo }}</strong>
              <span v-if="t.agendado_para" class="data" :class="{ atrasada: atrasada(t.agendado_para) }">
                <i class="bi bi-calendar-event me-1"></i>{{ dataFormatada(t.agendado_para) }}
              </span>
              <select
                :value="t.quadrante ?? ''"
                :aria-label="`Mover ${t.titulo} para`"
                @change="mover(t.id, $event.target.value)"
              >
                <option value="">Não classificada</option>
                <option v-for="p in PASTAS" :key="p.id" :value="p.id">{{ p.nome }}</option>
              </select>
            </article>
            <p v-if="!listas[''].value.length" class="vazia">Tudo classificado!</p>
          </div>
        </section>

        <!-- Eixos -->
        <div class="eixos">
          <span></span>
          <span>Urgente</span>
          <span>Não urgente</span>
        </div>

        <div class="grade">
          <span class="eixo-y eixo-y1">Importante</span>
          <span class="eixo-y eixo-y2">Não importante</span>

          <section
            v-for="p in PASTAS"
            :key="p.id"
            class="pasta"
            :class="[`q-${p.id}`, { alvo: alvo === p.id }]"
            :style="{ '--cor': p.cor }"
            @dragover.prevent="alvo = p.id"
            @dragleave="alvo = null"
            @drop.prevent="soltar($event, p.id)"
          >
            <h5><i class="bi bi-folder2-open me-1"></i>{{ p.nome }}
              <span class="contagem">{{ listas[p.id].value.length }}</span>
            </h5>
            <small>{{ p.dica }}</small>

            <div class="cartoes">
              <article
                v-for="t in listas[p.id].value"
                :key="t.id"
                class="cartao"
                :class="{ movendo: arrastando === t.id }"
                draggable="true"
                @dragstart="iniciarArraste($event, t)"
                @dragend="fimArraste"
              >
                <strong class="nome">{{ t.titulo }}</strong>
                <span v-if="t.agendado_para" class="data" :class="{ atrasada: atrasada(t.agendado_para) }">
                  <i class="bi bi-calendar-event me-1"></i>{{ dataFormatada(t.agendado_para) }}
                </span>
                <select
                  :value="t.quadrante ?? ''"
                  :aria-label="`Mover ${t.titulo} para`"
                  @change="mover(t.id, $event.target.value)"
                >
                  <option value="">Não classificada</option>
                  <option v-for="q in PASTAS" :key="q.id" :value="q.id">{{ q.nome }}</option>
                </select>
              </article>
              <p v-if="!listas[p.id].value.length" class="vazia">Solte tarefas aqui</p>
            </div>
          </section>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.matriz {
  width: 100%;
  padding-bottom: 12vh; /* espaço para a barra fixa de navegação */
}

@media (min-width: 768px) {
  .matriz {
    width: 80%;
    margin: 0 auto;
  }
}

.aviso {
  color: var(--l_yellow);
  font-weight: bold;
}

.pasta {
  background: var(--l_gray);
  border-radius: 0 2vh 0 2vh;
  border-top: 0.8vh solid var(--cor);
  padding: 2vh;
  min-height: 18vh;
  transition: transform 0.15s, box-shadow 0.15s;
}

.pasta.alvo {
  transform: scale(1.015);
  box-shadow: 0 0 0 3px var(--cor), 0 0 2vh var(--cor);
}

.pasta h5 {
  margin: 0;
  color: var(--cor);
}

.pasta small {
  display: block;
  color: var(--d_gray);
  opacity: 0.7;
  margin-bottom: 1vh;
}

.contagem {
  background: var(--cor);
  color: white;
  border-radius: 1em;
  padding: 0 0.5em;
  font-size: 0.75em;
  margin-left: 0.3em;
}

.entrada {
  margin-bottom: 2vh;
}

.entrada .cartoes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
}

.cartoes {
  display: flex;
  flex-direction: column;
  gap: 1vh;
}

.cartao {
  background: white;
  border-radius: 0 1.5vh 0 1.5vh;
  padding: 1.2vh 1.5vh;
  display: flex;
  flex-direction: column;
  gap: 0.5vh;
  cursor: grab;
  overflow-wrap: anywhere;
  color: var(--d_gray);
}

.cartao:active { cursor: grabbing; }
.cartao.movendo { opacity: 0.4; }

.data {
  font-size: 0.75rem;
  opacity: 0.75;
}

.atrasada {
  color: var(--d_red);
  opacity: 1;
  font-weight: bold;
}

.cartao select {
  font-size: 0.8rem;
  border: 1px solid var(--l_gray);
  border-radius: 0.5vh;
  background: var(--l_gray);
  padding: 0.3vh;
}

.vazia {
  color: var(--d_gray);
  opacity: 0.5;
  font-size: 0.85rem;
  text-align: center;
  padding: 2vh 0;
  margin: 0;
}

/* Grade 2x2 com eixos */
.eixos {
  display: none;
}

.eixo-y {
  display: none;
}

.grade {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2vh;
}

@media (min-width: 768px) {
  .eixos {
    display: grid;
    grid-template-columns: 4vw 1fr 1fr;
    gap: 2vh;
    text-align: center;
    font-weight: bold;
    color: var(--l_gray);
    margin-bottom: 1vh;
  }

  .grade {
    grid-template-columns: 4vw 1fr 1fr;
  }

  .eixo-y {
    display: block;
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    text-align: center;
    font-weight: bold;
    color: var(--l_gray);
  }

  .eixo-y1 { grid-column: 1; grid-row: 1; }
  .eixo-y2 { grid-column: 1; grid-row: 2; }

  .q-fazer    { grid-column: 2; grid-row: 1; }
  .q-agendar  { grid-column: 3; grid-row: 1; }
  .q-delegar  { grid-column: 2; grid-row: 2; }
  .q-eliminar { grid-column: 3; grid-row: 2; }
}
</style>