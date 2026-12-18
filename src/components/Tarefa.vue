<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  titulo: { type: String, required: true },
  descricao: { type: String, default: '' },
  agendado: { type: String, default: null }, // data ISO vinda da API (agendado_para)
})

// "18/12/2026 14:00" no fuso do navegador; vazio se não houver data
const dataFormatada = computed(() => {
  if (!props.agendado) return ''
  const d = new Date(props.agendado)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
})

const aberto = ref(false)

const fechar = () => (aberto.value = false)
const onEsc = (e) => {
  if (e.key === 'Escape') fechar()
}

// Ao abrir: escuta o Esc e trava o scroll da página. Ao fechar: desfaz.
watch(aberto, (v) => {
  if (v) {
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
    <!-- sempre ocupa a linha, para os cards terem a mesma altura com ou sem data -->
    <small class="data" :title="dataFormatada && `Agendado para ${dataFormatada}`">{{ dataFormatada }}</small>

    <Teleport to="body">
      <div v-if="aberto" class="overlay" @click.self="fechar">
        <div class="modal-tarefa" role="dialog" aria-modal="true">
          <button class="fechar" @click="fechar" aria-label="Fechar">&times;</button>
          <h4 class="modal-titulo"><u>{{ titulo }}</u></h4>
          <p class="modal-descricao">{{ descricao || 'Sem descrição.' }}</p>
          <p v-if="dataFormatada" class="modal-data">Agendado para {{ dataFormatada }}</p>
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

/* Título: sempre 2 linhas de altura */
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

/* Descrição: altura fixa + corte com "..." */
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

/* Data agendada: canto inferior direito, pequena */
.data {
  align-self: flex-end;
  margin-top: auto;
  min-height: 1.2em;
  font-size: 0.75rem;
  line-height: 1.2em;
  opacity: 0.75;
  white-space: nowrap;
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
  white-space: pre-wrap; /* mantém as quebras de linha do texto original */
}

/* Data agendada na versão detalhada: canto inferior direito, tamanho mediano */
.modal-data {
  text-align: right;
  margin: 2vh 0 0;
  font-size: 1.1rem;
  opacity: 0.8;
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