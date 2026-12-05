import express from 'express';
import cors from 'cors';
import { ObjectId } from 'mongodb';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const SERVICO_LOGIN = process.env.SERVICO_LOGIN || 'http://localhost:3001/api/v1/login';
const SERVICO_PERMISSAO = process.env.SERVICO_PERMISSAO || 'http://localhost:3001/api/v1/permissao';
const SERVICO_CADASTRO = process.env.SERVICO_CADASTRO || 'http://localhost:3002/api/v1/cadastro';
const SERVICO_CATALOGO_FILMES = process.env.SERVICO_CATALOGO_FILMES || 'http://localhost:3003/api/v1/filmes'

let permissao = [];
//Login do usuario
app.post('/login', async (req, res) => {
    try {
        const respostaApiLogin = await fetch(SERVICO_LOGIN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });
        const resposta = await respostaApiLogin.json();
        permissao = resposta.permissao;
        res.status(respostaApiLogin.status).json(resposta);
    } catch (erro) {
        res.status(502).json({ mensagem: "Serviço de login indisponível", respostaApiLogin });
    }
});
//Cadastra novo usuario
app.post('/cadastro', async (req, res) => {
    try {
        const respostaApiCadastro = await fetch(SERVICO_CADASTRO, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });
        const resposta = await respostaApiCadastro.json();
        res.status(respostaApiCadastro.status).json(resposta)
    } catch (error) {
        res.status(502).json({ mensagem: "Serviço de cadastro indisponível", error });
    }
});


//Api catalogo de filmes

//Cadastra filmes
app.post('/filmes', async (req, res) => {
    let respostaApiCatalogo = {};
    try {

        const respostaApiPermissao = await fetch(SERVICO_PERMISSAO,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            }
        );
        const respostaApiPermissaoJson = await respostaApiPermissao.json();

        const hashPermissao = permissao.permissao;
        const hashResposta = respostaApiPermissaoJson.permissao[permissao.indice].permissao;


        if (hashResposta !== hashPermissao) {
            return res.status(401).json({ mensagem: "Não autorizado" });
        }

        respostaApiCatalogo = await fetch(SERVICO_CATALOGO_FILMES, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });
        const resposta = await respostaApiCatalogo.json();
        return res.status(respostaApiCatalogo.status).json(resposta)
    } catch (error) {
        return res.status(502).json({ mensagem: "Serviço de cadastro de filmes indisponível", respostaApiCatalogo });
    }
});

//Busca todos os filmes
app.get('/filmes', async (req, res) => {
    try {

        const respostaApiPermissao = await fetch(SERVICO_PERMISSAO,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            }
        );
        const respostaApiPermissaoJson = await respostaApiPermissao.json();

        const hashPermissao = permissao.permissao;
        const hashResposta = respostaApiPermissaoJson.permissao[permissao.indice].permissao;


        if (hashResposta !== hashPermissao) {
            return res.status(401).json({ mensagem: "Não autorizado" });
        }

        const respostaApiCatalogo = await fetch(SERVICO_CATALOGO_FILMES, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        const resposta = await respostaApiCatalogo.json();
        return res.status(respostaApiCatalogo.status).json(resposta)
    } catch (error) {
        return res.status(502).json({ mensagem: "Serviço de cadastro de filmes indisponível" });
    }
});

//Busca filme por id
app.get('/filmes/:id', async (req, res) => {
    try {
        const id = new ObjectId(req.params.id);

        const respostaApiPermissao = await fetch(SERVICO_PERMISSAO,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            }
        );
        const respostaApiPermissaoJson = await respostaApiPermissao.json();

        const hashPermissao = permissao.permissao;
        const hashResposta = respostaApiPermissaoJson.permissao[permissao.indice].permissao;


        if (hashResposta !== hashPermissao) {
            return res.status(401).json({ mensagem: "Não autorizado" });
        }

        const respostaApiCatalogo = await fetch(SERVICO_CATALOGO_FILMES + "/" + id,
            {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });

        const resposta = await respostaApiCatalogo.json();
        return res.status(respostaApiCatalogo.status).json(resposta)
    } catch (error) {
        return res.status(502).json({ mensagem: "Serviço de cadastro de filmes indisponível" });
    }
});

//Atualiza filmes por id
app.put('/filmes/:id', async (req, res) => {
    try {
        const id = new ObjectId(req.params.id);


        const respostaApiPermissao = await fetch(SERVICO_PERMISSAO,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            }
        );
        const respostaApiPermissaoJson = await respostaApiPermissao.json();

        const hashPermissao = permissao.permissao;
        const hashResposta = respostaApiPermissaoJson.permissao[permissao.indice].permissao;


        if (hashResposta !== hashPermissao) {
            return res.status(401).json({ mensagem: "Não autorizado" });
        }

        const camposParaAtualizar = {};
        const dados = req.body;

        for (const [chave, valor] of Object.entries(dados)) {
            if (valor !== null && valor !== undefined && valor !== "") {
                camposParaAtualizar[chave] = valor;
            } else {
                continue;
            }
        }

        const respostaApiCatalogo = await fetch(SERVICO_CATALOGO_FILMES + "/" + id,
            {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(camposParaAtualizar)
            });

        const resposta = await respostaApiCatalogo.json();
        return res.status(respostaApiCatalogo.status).json(resposta)
    } catch (error) {
        return res.status(502).json({ mensagem: "Serviço de cadastro de filmes indisponível" });
    }
});

app.delete('/filmes/:id', async (req, res) => {
    try {
        const id = new ObjectId(req.params.id);

        const respostaApiPermissao = await fetch(SERVICO_PERMISSAO,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            }
        );
        const respostaApiPermissaoJson = await respostaApiPermissao.json();

        const hashPermissao = permissao.permissao;
        const hashResposta = respostaApiPermissaoJson.permissao[permissao.indice].permissao;


        if (hashResposta !== hashPermissao) {
            return res.status(401).json({ mensagem: "Não autorizado" });
        }

        const respostaApiCatalogo = await fetch(SERVICO_CATALOGO_FILMES + "/" + id,
            {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
            });

        const resposta = await respostaApiCatalogo.json();
        return res.status(respostaApiCatalogo.status).json(resposta);
    } catch (error) {
        return res.status(502).json({ mensagem: "Serviço de cadastro de filmes indisponível" });
    }
});

app.listen(PORT, () => {
    console.log(`Getway ativo na porta ${PORT}`)
});

