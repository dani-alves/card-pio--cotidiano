# 🍽️ Cardápio Cotidiano - Backend

**Cardápio Cotidiano** é uma plataforma inteligente de gerenciamento de cardápios escolares, desenvolvida para revolucionar a forma como escolas organizam, compartilham e controlam refeições no dia a dia. Com foco em transparência, qualidade nutricional e segurança alimentar, o sistema oferece uma solução completa para nutricionistas, cozinheiras e gestores escolares.

### 📌 O que é Cardápio Cotidiano?

Uma API REST robusta que centraliza o gerenciamento de cardápios escolares, permitindo:
- ✨ Visualização clara e organizada das refeições diárias
- 🔍 Rastreamento de alergênos e informações nutricionais
- 👥 Controle de usuários e permissões
- 📊 Gestão eficiente de itens do cardápio
- 🛡️ Segurança e confiabilidade nos dados alimentares

Desenvolvido como **Trabalho de Conclusão de Curso (TCC)** com as melhores práticas de desenvolvimento backend.

## 🚀 Tecnologias

- **Node.js** com Express.js
- **MySQL** para armazenamento de dados
- **Sequelize** como ORM
- **CORS** para controle de origem
- **Dotenv** para variáveis de ambiente

## 📦 Funcionalidades

- Gerenciamento de itens do cardápio
- Sistema de usuários
- API RESTful
- Cálculo de valor nutricional
- Controle de alergênos

## 🔧 Instalação

1. Clone o repositório:
```bash
git clone https://github.com/SEU_USUARIO/cardapio-escolar-backend.git
cd cardapio-escolar-backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente (crie um arquivo `.env`):
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASS=sua_senha
DB_NAME=cardapio_escolar
```

4. Configure o banco de dados:
```bash
mysql -u root -p < create_users_table.sql
```

5. Inicie o servidor:
```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`

## 📝 Estrutura do Projeto

- `app.js` - Arquivo principal com configuração do Express e rotas
- `package.json` - Dependências e scripts
- `create_users_table.sql` - Schema do banco de dados

## 👨‍💻 Autor

Seu Nome - TCC 2025

## 📄 Licença

ISC
