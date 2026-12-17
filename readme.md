🏛️ Website — Stuchi & Leite

Website institucional do escritório de arquitetura Stuchi & Leite, desenvolvido com HTML, CSS e JavaScript vanilla.

---

## 👨‍💻 Desenvolvido por:

**Mateus Durães dos Santos**
[LinkedIn](https://www.linkedin.com/in/mateus-duraes-dos-santos/)

---

## 🚀 Tecnologias
- HTML5
- CSS3
- JavaScript

---

## 💻 Páginas
index.html / projetos.html / publicacoes.html

---

## 📚 Bibliotecas
Nenhuma biblioteca utilizada

## 🖥️ Execução Local (Live Server)

Este projeto utiliza JavaScript Modules (type="module"), portanto não pode ser executado corretamente abrindo os arquivos HTML diretamente no navegador.

Para executar o projeto localmente, é obrigatório utilizar um servidor local, sendo recomendado o uso da extensão Live Server do Visual Studio Code.

Importante:
O Live Server deve ser iniciado com a pasta public definida como diretório raiz do servidor.
Iniciar o servidor a partir de outra pasta pode causar erros de importação de módulos, caminhos quebrados ou falhas no carregamento de scripts.

Procedimento recomendado:

  1. Abra o projeto no Visual Studio Code

  2. Clique com o botão direito sobre a pasta public

  3. Selecione “Open with Live Server”

---

## 📁 Manutenção do Projeto

  Como adicionar e atualizar projetos na página projetos.html

  Observação: Este projeto precisa de um servidor para ser executado. Você pode utilizar a extensão "Live Server" do Visual Studio Code.

  1. **Navegue até o seguinte diretório** <br>
  assets/projetos

  2. **Adicione uma nova pasta de projeto** <br>
    Crie uma nova pasta dentro de assets/projetos e coloque todas as imagens relacionadas ao novo projeto dentro dela.
    Certifique-se de que o nome da pasta esteja consistente com as convenções de nomenclatura (por exemplo, sem espaços ou caracteres especiais).

  3. **Atualize o arquivo de dados** <br>
    Vá até: /datas/data_projects.js (Este arquivo armazena todas as informações dos projetos exibidos na página projetos.html)

  4. **Adicione ou modifique os dados do projeto** <br>
    Dentro de data_projects.js, copie a estrutura de um projeto existente e cole abaixo dos demais. Em seguida, atualize cada propriedade (como title, thumbPath, description, etc.) com os detalhes do novo projeto.

  5. **Exemplo:**
  ```js
    {
      title: "Nome do Novo Projeto",
      id: 1,
      imgSizeClass: "grid--col3",
      type: "urbanismo",
      description: "Breve resumo do projeto.",
      date: "Data do projeto",
      imagesPaths: [
        "projetos/novo_projeto/imagem_2.jpg",
        "projetos/novo_projeto/imagem_3.jpg",
        "projetos/novo_projeto/imagem_4.jpg"
      ]
    }
  ```

  6. **Gere as páginas dos projetos** <br>
    Cada projeto tem uma página própria (ex.: /projetos/apartamento-gravata/), usada pelo Google e pelas prévias de link no WhatsApp/LinkedIn. Essas páginas e o sitemap.xml são gerados a partir do data_projects.js. Sempre que adicionar, remover ou editar um projeto (ou alterar o projetos.html), rode na raiz do repositório:
      ```bash
      node scripts/gerar-paginas-projetos.mjs
      ```
    Não edite os arquivos dentro de public/projetos/ à mão: eles são recriados toda vez que o script roda. O endereço de cada projeto vem do título (sem acentos e com hífens), então mudar o título muda o endereço.

  7. Salve e verifique

---

## 🔥 Deploy e hospedagem

Este projeto está hospedado no [🔥Firebase Hosting](https://firebase.google.com/docs/hosting) (projeto `stuchileite-website`). A configuração fica em `firebase.json` e `.firebaserc`, na raiz do repositório.

Somente a pasta `public` é publicada. Os arquivos do site ficam dentro dela; o resto (scripts, readme, configurações) fica fora e não vai ao ar.

### Deploy automático (GitHub Actions)

Todo push na branch `main` publica o site sozinho, pelo workflow `.github/workflows/deploy.yml`. Ele:

  1. baixa o código;
  2. roda `node scripts/gerar-paginas-projetos.mjs` (se as páginas commitadas estiverem desatualizadas, avisa no log, mas publica as recém-geradas);
  3. publica a pasta `public` no Firebase Hosting.

Para publicar sem fazer push, vá em **GitHub > Actions > "Deploy no Firebase Hosting" > Run workflow**.
O andamento e os erros de cada deploy aparecem na aba **Actions** do repositório.

**Configuração (uma vez só):** o workflow precisa do secret `FIREBASE_SERVICE_ACCOUNT_STUCHILEITE_WEBSITE`, com o JSON de uma conta de serviço do Firebase.

  - Jeito mais fácil: na raiz do repositório, rode `firebase init hosting:github`, informe o repositório `MateusDuraessantos/stuchi-e-leite` e deixe o CLI criar a conta de serviço e o secret. Quando ele perguntar se quer criar workflows, responda **não** (o workflow já existe).
  - Jeito manual: no [Google Cloud Console](https://console.cloud.google.com/iam-admin/serviceaccounts?project=stuchileite-website), crie uma conta de serviço com o papel **Firebase Hosting Admin**, gere uma chave JSON e cole o conteúdo inteiro em **GitHub > Settings > Secrets and variables > Actions > New repository secret**, com o nome `FIREBASE_SERVICE_ACCOUNT_STUCHILEITE_WEBSITE`.

### Deploy manual (pelo computador)

  1. Instale o Firebase CLI e faça login (uma vez só):
     ```bash
     npm install -g firebase-tools
     firebase login
     ```
  2. Se mexeu em projetos, gere as páginas: `node scripts/gerar-paginas-projetos.mjs`
  3. Para testar localmente como no Firebase: `firebase emulators:start --only hosting` (abre em http://127.0.0.1:5000)
  4. Publique: `firebase deploy --only hosting`
  5. Confira em https://www.stuchileite.com
