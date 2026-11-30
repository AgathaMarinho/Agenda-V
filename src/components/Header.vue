<script setup>
import {ref} from 'vue'

const brand = ref('Agenda-V')
const btn = ref('algo')
</script>

<template>
    <div class="bloco">
        <h1>{{ brand }}</h1>
    </div>

</template>

<style scoped>
div .bloco{
    width: 100%;
    height: 18vh;
    border: 1vh dotted aliceblue;
    background-color: rgb(0, 37, 58);
}

div h1{
    color: aliceblue;
    padding: 2vh 0vh 0vh 3vw;
}
</style>