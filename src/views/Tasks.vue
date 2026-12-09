<script setup>
import Header from '@/components/Header.vue'
import {titulo} from '@/components/export'
titulo.value = 'Tarefas'

</script>

<template>
    <Header/>
    <div>
        <ol>
            <li>szrdtfygh</li>
            <li>zsxdfghj</li>
            <li>zxdcfghjdfghyrfgasdfghjASDF</li>
        </ol>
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
</style>