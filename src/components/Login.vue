<script setup>
import { ref, onMounted, onActivated } from 'vue'   

const signIn = ref(false)

// Executa toda vez que o componente é criado na tela
onMounted(() => {
  signIn.value = false
})

// Executa toda vez que o componente volta de um cache (<KeepAlive>)
onActivated(() => {
  signIn.value = false
})
</script>

<template>
    <!--
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    AINDA PRECISA FAZER O TITULO DA PÁGINA MUDAR PARA SIGN-IN QUANDO NECESSÁRIO
    -->
    <div class="container bloco col-10 col-md-6 justify-content-center">
        <form action="" method="get">
            <div v-if="signIn == true" class="row">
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
                <p v-if="signIn == true">* <u>Precisa de pelo menos 8 caracteres</u></p>
            </div>
            <div class="row justify-content-center">
                <p v-if="signIn == false"><!-- só pra manter o espaçamento--></p>
                <div class="col-md-3"></div>
                <button v-if="signIn == false" class="botao d-block text-center col-10 col-md-6" id="login">Entrar</button>
                <button v-if="signIn == true" class="botao d-block text-center col-10 col-md-6" id="signin">Registrar</button>
                <div class="col-md-3"></div>
            </div>
        </form>
        <div class="row justify-content-center check">
            <button type="button" @click="signIn = !signIn" class="btn btn-link" id="submit">
                {{ signIn ? 'Já tem uma conta? Entre aqui' : 'Clique aqui caso não tenha registrado uma conta' }}
            </button>
            <button v-if="signIn == false" class="btn btn-link">Esqueci minha senha</button> <!-- falta fazer essa parte funcionar -->
        </div>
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
    transition: transform 0.2s;
}

input:hover{
    transform: scale(1.01);
}

button{
    border-style: none;
}

p{
    color: var(--d_gray);
    opacity: 70%;
    font-size: 1.8vh;
    padding-top: 1vh;
}
</style>