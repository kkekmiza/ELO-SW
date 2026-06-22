from flask import Flask, render_template, request, redirect, url_for
import json
import os

app = Flask(__name__)

ARQUIVO = "dados.json"

# =========================================================
# LEITURA POR VOZ
# =========================================================
try:
    import pyttsx3

    voz = pyttsx3.init()

    def falar(texto):
        voz.say(texto)
        voz.runAndWait()

except:
    def falar(texto):
        pass


# =========================================================
# FUNÇÕES DE BANCO DE DADOS RESIDENCIAL (JSON)
# =========================================================

def carregar_dados():
    if os.path.exists(ARQUIVO):
        with open(ARQUIVO, "r", encoding="utf-8") as arquivo:
            try:
                return json.load(arquivo)
            except:
                return []
    return []


def salvar_dados(dados):
    with open(ARQUIVO, "w", encoding="utf-8") as arquivo:
        json.dump(dados, arquivo, indent=4, ensure_ascii=False)


# =========================================================
# PÁGINA INICIAL
# =========================================================

@app.route('/')
def home():
    falar("Menu principal")
    return render_template("index.html")


# =========================================================
# CONFIGURAÇÕES DE ACESSIBILIDADE (NOVA TELA OFICIAL)
# =========================================================

@app.route('/acessibilidade')
def acessibilidade():
    falar("Menu de configurações de acessibilidade")
    return render_template("acessibilidade.html")


# =========================================================
# PEDIR AJUDA (SALVANDO TELEFONE E ATUALIZANDO CAIXA DE CONVERSA)
# =========================================================

@app.route('/ajuda', methods=["GET", "POST"])
def ajuda():

    if request.method == "POST":

        usuarios = carregar_dados()

        novo_id = max([u["id"] for u in usuarios], default=0) + 1

        novo_usuario = {

            "id": novo_id,

            "nome": request.form.get("nome"),

            "telefone": request.form.get("telefone", ""),  # Salvando o número do aluno

            "tipo_deficiencia": request.form.get(
                "tipo_deficiencia",
                "Não informado"
            ),

            "tipo_ajuda": request.form.get(
                "tipo_ajuda",
                "Não informado"
            ),

            "caixa_conversa": request.form.get("caixa_conversa", ""),  # Descrição livre

            "prioridade": request.form.get(
                "prioridade",
                "Baixa"
            ),

            "status": "Aguardando voluntário",

            "voluntario": ""

        }

        usuarios.append(novo_usuario)

        salvar_dados(usuarios)

        falar("Solicitação cadastrada com sucesso")

        return render_template("ajuda_sucesso.html", nome=novo_usuario["nome"])

    return render_template("ajuda.html")


# =========================================================
# MINHAS SOLICITAÇÕES
# =========================================================

@app.route("/solicitacoes")
def solicitacoes():

    usuarios = carregar_dados()

    return render_template(
        "solicitacoes.html",
        pedidos=usuarios
    )


# =========================================================
# VOLUNTÁRIO (MOSTRA APENAS OS CHAMADOS AGUARDANDO)
# =========================================================

@app.route("/voluntario")
def voluntario():

    usuarios = carregar_dados()

    chamados = []

    for usuario in usuarios:

        if usuario["status"] == "Aguardando voluntário":
            chamados.append(usuario)

    return render_template(
        "voluntario.html",
        pedidos=chamados
    )


# =========================================================
# ACEITAR CHAMADO (ABRE A TELA DE CONTATO DINÂMICA)
# =========================================================

@app.route("/aceitar/<int:chamado_id>", methods=["POST"])
def aceitar_chamado(chamado_id):

    usuarios = carregar_dados()
    chamado_selecionado = None

    for usuario in usuarios:

        if usuario["id"] == chamado_id:

            usuario["status"] = "Em atendimento"

            usuario["voluntario"] = "Voluntário Cadastrado"
            
            chamado_selecionado = usuario

            falar("Chamado aceito com sucesso")

            break

    salvar_dados(usuarios)
    
    # Se encontrou o chamado, renderiza a tela com o botão do WhatsApp dinâmico
    if chamado_selecionado:
        return render_template("chamado_aceito.html", pedido=chamado_selecionado)

    return redirect(url_for("voluntario"))


# =========================================================
# FINALIZAR CHAMADO
# =========================================================

@app.route("/finalizar/<int:chamado_id>", methods=["POST"])
def finalizar(chamado_id):

    usuarios = carregar_dados()

    for usuario in usuarios:

        if usuario["id"] == chamado_id:

            usuario["status"] = "Concluído"

            break

    salvar_dados(usuarios)

    return redirect(url_for("solicitacoes"))


# =========================================================

if __name__ == "__main__":
    app.run()