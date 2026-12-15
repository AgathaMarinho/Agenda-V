import {ref} from 'vue'

/* TITULO DAS PÁGINAS */
export const titulo = ref('default')

/* COISAS PARA O RESIZE DO BOOTSTRAP FUNCIONAR*/
export const width = ref(window.innerWidth)

export const updateWidth = () => {
  width.value = window.innerWidth
}