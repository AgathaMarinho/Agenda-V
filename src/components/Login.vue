<script setup>
</script>

<template>
    <div class="container bloco col-10 col-md-6 justify-content-center">
        <form action="" method="get">
            <div class="row">
                <label for="nome">Nome:</label>
                <input type="text" name="Nome" id="nome">
            </div>
            <div class="row">
                <label for="email">Email:</label>
                <input type="email" name="Email" id="email">
            </div>
            <div class="row">
                <label for="senha">Senha:</label>
                <input type="password" name="Senha" id="senha">
                <p>* <u>Precisa de pelo menos 8 caracteres</u></p>
            </div>
            <div class="row justify-content-center">
                <button class="botao d-block text-center col-10 col-md-5">Entrar</button>
            </div>
        </form>
    </div>
    
</template>

<style scoped>

.row{
    padding-bottom: 1vh;
}

input{
    background: var(--l_gray);
    border-radius: 0 2vh 0 2vh;
    border-color: white;
    height: 4.8vh;
}

input:hover{
    transform: scale(1.01);
}

p{
    color: var(--d_gray);
    opacity: 70%;
    font-size: 1.8vh;
    padding-top: 1vh;
}
</style>