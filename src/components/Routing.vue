<script setup>
</script>

<template>
    <div>
        <router-link to="/Tasks"> <img src="../../public/icon-calendar-96.png" alt="Tasks"> </router-link>
        <router-link to="/"> <img src="../../public/icon-home-96.png" alt="Home"> </router-link>
        <router-link to="/About"> <img src="../../public/icon-external-link-96.png" alt="About"> </router-link>
    </div> <!-- TROCAR PARA ICONS BOOTSTRAP (COR ALTERAVEL) -->
    <router-view/>
</template>

<style scoped>
/* AJUSTAR PARA QUE NÃO FIQUE TAPANDO NADA
*{
    z-index: 3;
}
*/

img:hover{ /* COLOCAR BRILHO DE ALGUMA FORMA*/
    transition-duration: 200ms;
    opacity: 100%;
    transform: scale(115%);
    margin: 0.5vh;
}

img{
    opacity: 30%;
    width: 6vh;
}

div {
    margin: 2vh;
    max-width: fit-content;
    color: var(--l_gray);
    position: absolute;
    bottom: 0;
    font-family: 'KiwiSoda';
    align-self: center;
    font-size: 3vh;
    padding: 3vh;
}
</style>