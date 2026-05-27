const jwt = require ('jsonwebtoken')

// Verifica se existe algum token
function verificarAutenticacao(req,res, next){

    const token = req.cookies?.token

    // Se não tiver , já redireciona o usuário para a tela de login
    if (!token) {
        return res.redirect('/login')
    }

    try{

        const dados = jwt.verify(token,process.env.JWT_SECRET)

        req.usuario = dados
        res.locals.usuario = dados
        next()

    }
    catch(erro){
        res.clearCookie('token')
        return res.redirect('login')
    }

}

// FIltros por perfil
// Apenas adm
function somenteAdmin(req,res,next) {
    if (req.usuario.perfil !== "administrador") {
        return res.status(403).render('erro', {mensagem: "Acesso negado: Somente administradores"})
    }
    next()
}

// Apenas ofertante
function somenteOfertante(req,res,next) {
    if (req.usuario.perfil !== "administrador" && req.usuario.perfil !== "ofertante") {
        return res.status(403).render('erro', {mensagem: "Acesso negado: Área para administradores e ofertantes"})
    }
    next()
}

// Apenas interessados
function somenteInteressado(req,res,next) {
    if (req.usuario.perfil !== "interessado") {
        return res.status(403).render('erro', {mensagem: "Acesso negado: Área exclusiva para interessados"})
    }
    next()
}

// Área para interessados e ofertantes
function usuariosComuns(req,res,next){
     if (req.usuario.perfil !== "interessado" && req.usuario.perfil !== "ofertante") {
        return res.status(403).render('erro', {mensagem: "Acesso negado"})
    }
    next()
}

module.exports = {
    verificarAutenticacao,
    somenteAdmin,
    somenteInteressado,
    usuariosComuns,
    somenteOfertante
}