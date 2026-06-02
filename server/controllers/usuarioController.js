

// importar pacotes 
// para criptografia
const bcrypt = require('bcrypt')

// para lidar com cookies

const jwt = require('jsonwebtoken')
const usuarioModel = require("../models/usuarioModel.js")

module.exports = {
    // FUNÇÕES DE LOGIN
    login: async (req,res) => {
        try {
            // Pega as informações das caixinhas da view, de acordo com o name delas
            const {email, senha} = req.body

            // Executa a função de busca no model
            const usuario = await usuarioModel.buscarPorEmail(email)
            // Se nao existir, mensagem de erro
            if (!usuario) return res.status(404).render('erro', {mensagem: "Credenciais invalidas"})

            // compara a senha que o usuario digitou, com a senha do usuario retornado no banco
            const senhaValida = await bcrypt.compare(senha, usuario.senha)
            // Se senhas nao coincidirem, mensagem de erro
            if (!senhaValida) return res.status(404).render('erro', {mensagem: "Credenciais invalidas"})

            // Gera o token de acesso, contendo o perfil
            const token = jwt.sign(
                {id: usuario.id, perfil: usuario.perfil, nome: usuario.nome},
                process.env.JWT_SECRET,
                {expiresIn: '2h'}
            )

            // Guardar o token nos cookies do navegador
            res.cookie('token', token, {httpOnly: true})

            // redirecionamento de acordo com o perfil
            if(usuario.perfil === 'administrador') return res.redirect("/usuarios")
            if(usuario.perfil === 'ofertante') return res.redirect("/produtos/meus-produtos")
            if(usuario.perfil === 'interessado') return res.redirect("/produtos/vitrine")
            

        } catch (erro) {
            res.status(500).render('erro', {mensagem: "Erro interno no servidor"})
        }
    },

    logout: (req,res) => {
        // Limpa o token dos cookies
        res.clearCookie('token')
        // volta para a tela de login
        res.redirect("/login")

    },

    // CRUD
    // CRIAR USUARIOS

    renderizarCadastro: () => {
        res.render('usuarios/cadastrar')
    },

    cadastrar: async (req, res) => {
        try {
            // Objeto com as informações preenchidas nos inputs
            const {nome , email, senha, telefone, perfil} = req.body
        
        

        if (perfil === 'administrador') {
            return res.status(403).render('erro', {mensagem: "Você não possui acesso"})      
        }

        const fotoDaPessoa = req.file ? `uploads/usuarios/${req.file.filename}` : null

        // Criptografa a senha do ususario
        const senhaHash = await bcrypt.hash(senha, 10)

        // Chama o model passando as informações ja corrigidas
        await usuarioModel.criarUsuario(nome, email, senhaHash, telefone, fotoDaPessoa, perfil)

        let redirecionadoPara = '/login'

        if (req.cookies && req.cookies.token) {
            try{
                const decodificado = jwt.verify(req.cookies.token, process.env.JWT_SECRET)
                if (decodificado.perfil === 'administrador') {
                    redirecionadoPara = '/usuarios'
                    
                }

            }
            catch (erro){
                // Segue o jogo indo pra login mesmo

            }
        }
        // Ao fim, redireciona o usuario pra onde ele tem que ir, /login ou /usuarios
        res.redirect(redirecionadoPara)
   
        }
        catch (error) {
            console.error("Erro ao cadastrar:", error)
            res.status(500).render('erro', {mensagem: "Erro ao cadastrar usuario"})
        }
    },
    // READ - listar usuários
    listar: async (req, res) => {
        try {
            // Se deu certo, mostra a página de usuários
            const usuarios = await usuarioModel.listarUsuarios()
            // Renderiza a tela de usuários, passando o objeto c/ a lista completa
            res.render('usuarios/listar', { usuarios })
        } catch (error) {
            // Se deu erro, mostra a tela de erro padrão p/ pessoa
            res.status(500).render('erro', {mensagem: "Erro ao listar usuarios"})
        }
    }
}