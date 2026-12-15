<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { width, updateWidth} from '@/components/export'

onMounted(() => window.addEventListener('resize', updateWidth))
onUnmounted(() => window.removeEventListener('resize', updateWidth))
//Adicionar rotação de frases
const citacao = ref("Isso vai ser uma menssagem de boas vindas")
const autor = ref("e provavelmente vou tirar essa parte")
</script>

<template >
    <MobileMenu v-if="width < 768" />
    <DesktopMenu v-else />
    
        <main :class="['container','row-2', width < 768 ? 'col-10' : 'col-8']">
            <section>
                <p>"{{ citacao }}"</p>
                <span>~ {{ autor }}</span>
            </section>
            <button><router-link to="/About">Informações adicionais</router-link></button>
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
    max-height: 80vh;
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