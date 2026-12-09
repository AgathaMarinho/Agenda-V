<script setup>
import {ref} from 'vue'
//Adicionar rotação de frases
const citacao = ref("To sem criatividade para colocar algo no lugar por enquanto.")
const autor = ref("Agatha Marinho")
</script>

<template>

    <main>
        <section>
            <p>"{{ citacao }}"</p>
            <span>~ {{ autor }}</span>
        </section>
        <button>é um botão ( que não funciona, ainda )</button>
    </main>

</template>

<style scoped>

main {
    position:relative;
    background: var(--l_gray);
    max-width:85%;
    border-radius:0 2vh 0 2vh;
    padding:6vh;
    display:flex;
    flex-direction:column;
    align-items:center;
    gap:10px;
}

section {
    display: flex;
    width:100%;
    flex-direction:column;
    gap:10px;
    margin-bottom:25px;
}

p {
    font-weight:bold;
    font-style: italic;
    font-size:2rem;
    text-align:left;
}

span {
    align-self:end;
    color: var(--d_blue);
}

button {
    background:var(--d_blue);
    color: white;
    padding:10px;
    border: 0;
    font-size:1.2rem;
    border-radius:0 2vh 0 2vh;
    font-weight:bold;
    margin-top:20px;
    cursor:pointer;
    transition: transform 0.2s;
}

button:hover{
    transform: scale(1.05);
}

</style>