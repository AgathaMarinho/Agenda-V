<script setup>
import {ref} from 'vue'
const task_titulo = ref('titulo da tarefa')
const task = ref('- algo que precisa ser feito')

import {titulo} from '@/components/export'
titulo.value = 'Tarefas'

import Header from '@/components/Header.vue'


</script>

<template>
    <MobileMenu v-if="width < 768" />
    <DesktopMenu v-else />
    
    <Header/> <!-- fazer as tarefas aparecerem aqui automaticamente (3 tarefas por linha no computador e só 1 no celular)-->

    <div :class="['container', width < 768 ? 'row-1, col-1' : 'row-1, col-10']">
        <h4><u>{{ task_titulo }}</u></h4>
        <p>{{ task }}</p>
    </div>
    <div :class="['container', width < 768 ? 'row-1, col-1' : 'row-1, col-10']">
        <h4><u>{{ task_titulo }}</u></h4>
        <p>{{ task }}</p>
    </div>
    <div :class="['container', width < 768 ? 'row-1, col-1' : 'row-1, col-10']">
        <h4><u>{{ task_titulo }}</u></h4>
        <p>{{ task }}</p>
    </div>
    <div :class="['container', width < 768 ? 'row-1, col-1' : 'row-1, col-10']">
        <h4><u>{{ task_titulo }}</u></h4>
        <p>{{ task }}</p>
    </div>
    <div :class="['container', width < 768 ? 'row-1, col-1' : 'row-1, col-10']">
        <h4><u>{{ task_titulo }}</u></h4>
        <p>{{ task }}</p>
    </div>
    <div :class="['container', width < 768 ? 'row-1, col-1' : 'row-1, col-10']">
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
    margin-bottom: 2vh;
}

p{
    text-align: left;
}
</style>