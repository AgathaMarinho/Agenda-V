<script setup>
import Header from '@/components/Header.vue'
import { titulo } from '@/components/export'
titulo.value = 'Informações adicionais'
</script>

<template>
    <Header/>
    <div class="container position-absolute top-50 start-50 translate-middle" >
        <h5>Essa plataforma foi criada com objetivo de ajudar todos aqueles que apresentam dificuldades em manter suas tarefas diárias planejadas e dentro do prazo, utilizando-se de estratégias muito comumente recomendadas para pessoas com TDAH (Transtorno do Déficit de Atenção com Hiperatividade).</h5>
    </div>
</template>

<style scoped>
div{
    color: var(--l_gray);
    min-width: 50%;
    max-width:60%;
    justify-content: center;
    text-align: center;
}
</style>