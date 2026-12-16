<script setup>
defineProps({
  titulo: { type: String, required: true },
  descricao: { type: String, default: '' },
})
</script>

<template>
  <div class="a h-100">
    <h4><u>{{ titulo }}</u></h4>
    <p v-if="descricao">{{ descricao }}</p>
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

p {
  text-align: left;
  margin: 0;
}
</style>