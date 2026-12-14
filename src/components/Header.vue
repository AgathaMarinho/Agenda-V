<script setup>
import {titulo} from '@/components/export'
</script>

<template>

    <header class="container col-12 row-1">
        <h1 class="font-destaque">{{ titulo }}</h1>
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
    text-shadow: 0 0.5vh 2vh var(--d_gray);
}

</style>