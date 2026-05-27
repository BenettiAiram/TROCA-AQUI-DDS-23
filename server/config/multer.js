// IMPORTAÇÃO DOS MODULOS NECESSARIO
const multer = require("multer")
const path = require("path")
const fs = require('fs')

// Configuração do diskStorage, lugar onde as imagens serão armazenadas
const storage = multer.diskStorage({

    // Definição da pasta de Destino
    destination: (req, file, cb) => {
        // Pasta reserva para caso de errado o local certo
        let pastaDestino = 'gerais'

        // Dependendo da rota que chamar, encaminha a imagem para a pasta correta
        if (req.originalUrl.includes('usuarios')) {
            pastaDestino = 'usuarios'
            
        }
        else if (req.originalUrl.includes('/produtos')) {
            pastaDestino = 'produtos'
        }

        // Variavel que guarda o caminho da pasta principal de uploads
        const uploadPath = path.join(__dirname, `../../client/public/uploads/${pastaDestino}`)
        
        // Se nao existir a pasta, o node tenta criar com o modulo fs
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, {recursive: true})
            
        }

        // Função de callback, null diz que nao houve erro nenhum, e retorna o caminho para a imagem
        cb(null, uploadPath)

    },

    // função para alterar o nome do arquivo
    filename: (req, file, cb) => {
        // pega a data final
        const timestamp = Date.now()
        // gera um numero aleatorio
        const numeroAleatorio = Math.round(Math.random() * 1E9)
        // pega a extensão do arquivo
        const extensaoDoArquivo = path.extname(file.originalname)
        

        // veriavel com o nome final do arquivo, ja com as alterações para evitar duplicatas
        const nomeFinalSeguro = `${timestamp}-${numeroAleatorio}${extensaoDoArquivo}`

        // Função de callback, null diz que nao houve erro nenhum, e retorna o caminho para a imagem
        cb(null, nomeFinalSeguro)
    }
})

const upload = multer ({storage: storage})

module.exports = upload;