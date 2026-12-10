<script setup>
const ano = new Date().getFullYear()
</script>

<template>

    <footer>
        Criado por <span><a href="https://github.com/AgathaMarinho">Agatha Marinho</a></span> &copy; {{ ano }}
    </footer>
    
</template>

<style scoped >
footer {
    font-family: 'Poppins';
    font-size: 1vh;
    font-weight: bold;
    position: fixed;
    bottom:0;
    align-self: end;
    text-align: center;
    color: var(--l_gray);
    opacity: 80%;
    padding:0.5vh 1vh;
}

span{
    font-weight: bold;
    font-size: 1.1vh;
}

</style>