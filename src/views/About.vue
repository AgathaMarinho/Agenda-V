<script setup>
import {ref} from 'vue'
import Header from '@/components/Header.vue'
import { titulo } from '@/components/export'
titulo.value = 'Informações adicionais'

const info = ref('Essa plataforma foi criada com objetivo de ajudar todos aqueles que apresentam dificuldades em manter suas tarefas diárias planejadas e dentro do prazo, utilizando-se de estratégias muito comumente recomendadas para pessoas com TDAH (Transtorno do Déficit de Atenção com Hiperatividade).') 
</script>

<template>
    <Header/>
        <div class="container position-relative mt-4">
            <div class="row">
                <div class="col-1 col-md-3"></div>
                <div class="col-10 col-md-6">
                    <h5>{{ info }}</h5>
                    <h7>(Ainda em fase de desenvolvimento)</h7>
                    <br><br>
                    <h5 class="font-destaque">clique no livro abaixo para voltar ao menu inicial</h5>
                <div class="col-1 col-md-3"></div>
                </div>
            </div>
        </div>
        
</template>

<style scoped>

.container{
    position: relative;
    display: flex;
    justify-content: center;
    color: var(--l_gray);
    justify-content: center;
    text-align: center;
}
</style>