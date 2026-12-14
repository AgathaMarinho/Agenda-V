<script setup>
import {ref} from 'vue'
const task_titulo = ref('titulo da tarefa')
const task = ref('- algo que precisa ser feito')

import {titulo} from '@/components/export'
titulo.value = 'Tarefas'

import Header from '@/components/Header.vue'


</script>

<template>
    <Header/>
    <div>
        <h4><u>{{ task_titulo }}</u></h4>
        <p>{{ task }}</p>
    </div>
</template>

<style scoped>
div {
    position:relative;
    background: var(--l_gray);
    max-width:90%;
    border-radius:0 2vh 0 2vh;
    padding:6vh;
    display:flex;
    flex-direction:column;
    align-items:center;
    gap:10px;
}

p{
    text-align: left;
}
</style>