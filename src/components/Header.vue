<script setup>
import {titulo} from '@/components/export'
</script>

<template>

    <header>
        <h1>{{ titulo }}</h1>
    </header>

</template>

<style scoped>

header {
    min-width: 80%;
    max-width: 80%;
    position: relative;
    text-align: center;
    font-size: 3.5vh;
    color:var(--l_gray);
    margin:3vh;
    font-family: 'KiwiSoda';
    text-shadow: 0 0.5vh 2vh var(--d_gray);
}

</style>