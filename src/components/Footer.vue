<script setup>
import {ref} from 'vue'
const ano = new Date().getFullYear()
</script>

<template>

    <footer>
        Criado por <span>Agatha Marinho</span> &copy; {{ ano }}
    </footer>
    
</template>

<style scoped>
footer {
    position:fixed;
    margin: 0 auto;
    bottom:0;
    text-align:center;
    color:#CCD6D9;
    padding-bottom:20px;
}

span{
    font-family: KiwiSoda;
}

</style>