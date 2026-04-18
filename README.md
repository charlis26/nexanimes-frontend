# NexAnimes Frontend

Frontend do projeto NexAnimes, desenvolvido com React e Vite.

Este sistema consome a API de scraping de animes e mangás e exibe:

- Home com blocos de animes
- Lista de animes
- Detalhes de anime
- Lista de episódios
- Player de vídeo
- Histórico de episódios assistidos

---

# Tecnologias utilizadas

- React
- Vite
- JavaScript
- CSS
- Fetch API

---

# Requisitos

Node.js:

18 ou superior

---

# Instalação

Clone o repositório:

git clone https://github.com/seu-usuario/nexanimes-frontend

Entre na pasta:

cd nexanimes-frontend

Instale as dependências:

npm install

---

# Configuração

Crie o arquivo:

.env

Exemplo:

VITE_API_BASE_URL=http://localhost:10000/api

Em produção:

VITE_API_BASE_URL=https://seudominio.com/api

---

# Rodar em desenvolvimento

npm run dev

O sistema abrirá normalmente em:

http://localhost:5173

---

# Build para produção

npm run build

Isso irá gerar a pasta:

dist/

Essa pasta será usada na VPS com Nginx.

---

# Preview do build

npm run preview

---

# Estrutura do projeto

src/

components/
pages/
services/
styles/

App.jsx
main.jsx

---

# Deploy

Fluxo de produção:

1) npm run build
2) enviar pasta dist para VPS
3) configurar Nginx
4) acessar o site

---

# Autor

Richardson P. Sodre