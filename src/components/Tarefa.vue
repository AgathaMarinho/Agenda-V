<script setup>
defineProps({
  titulo: { type: String, required: true },
  descricao: { type: String, default: '' },
})
</script>

<template>
  <div class="a h-100">
    <h4 class="titulo"><u>{{ titulo }}</u></h4>
    <p class="descricao">{{ descricao }}</p>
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
  --linhas: 4; /* telas menores: 3 linhas + a 4ª com "..." */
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
    --linhas: 6; /* desktop: 5 linhas + a 6ª com "..." */
  }
}
</style>