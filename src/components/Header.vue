<script setup>
import {titulo} from '@/components/export'
</script>

<template>
    <header>
        <div class="row justify-content-center"">
            <h1 class="font-destaque col-12">{{ titulo }}</h1>
        </div>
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