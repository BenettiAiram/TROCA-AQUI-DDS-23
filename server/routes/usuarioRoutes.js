// importação do modulo express
const express = require("express");

const router = express.Router();

// importar o controller do usuario
const usuarioController = require("../controllers/usuarioController.js")

// Importar os middlewares de autenticação
const { verificarAutenticacao, somenteAdmin } = require("../middlewares/authMiddleware.js")


// Importar o multer
const upload = require("../config/multer.js")
// declaração das rotas do usuario

// rotas publicas

// envia os dados de login
router.post("/login", usuarioController.login)

// rota de saida
router.get("/logout", usuarioController.logout)


// Rota de cadastro de usuario
// O multer, salva a imagem primeiro, atraves do upload single, depois chama o controller
router.post("/cadastrar", upload.single('foto'), usuarioController.cadastrar)

//rotas privadas
//
router.use(verificarAutenticacao)
router.use(somenteAdmin)


// obtem a lista de usuarios
router.get("/", (req, res) => {
  res.status(200).render('usuarios/listar')});

// retornar a pagina de cadastro

router.get("/cadastro", (req, res) => {
  res.status(200).render('usuarios/cadastrar')});

module.exports = router
