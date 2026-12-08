<script setup>
</script>

<template>
    <div>
        <router-link to="/"> Home </router-link> 
        <router-link to="/About"> About </router-link>
    </div>
    <router-view/>
</template>

<style scoped>
div {
    position: sticky;
    font-family: 'KiwiSoda';
    align-self: start;
    font-size: 3vh;
    padding: 3vh;
}
</style>