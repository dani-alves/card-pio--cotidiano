const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { Sequelize, DataTypes } = require("sequelize");
const mysql2 = require("mysql2");
const app = express();
app.use(express.json());
app.use(cors());

dotenv.config();

const PORT = process.env.PORT || 3000;

// Configuração do Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    define: {
      underscored: true
    }
  }
);

// =================== DEFINIÇÃO DOS MODELOS ===================

// Model para Item do Cardápio
const MenuItem = sequelize.define("menuItem", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  descricao: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  valorNutricional: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  alergenos: {
    type: DataTypes.JSON,
    allowNull: true,
  }
}, {
  timestamps: true,
  tableName: "menu_items"
});

// Model para Cardápio Diário
const DailyMenu = sequelize.define("dailyMenu", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  data: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  periodo: {
    type: DataTypes.ENUM('CAFE_MANHA', 'ALMOCO', 'LANCHE', 'JANTAR'),
    allowNull: false,
  },
  itens: {
    type: DataTypes.JSON,
    allowNull: false,
  }
}, {
  timestamps: true,
  tableName: "daily_menus"
});

// Model para Alergias
const Allergen = sequelize.define("allergen", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  descricao: {
    type: DataTypes.TEXT,
    allowNull: true,
  }
}, {
  timestamps: true,
  tableName: "allergens"
});


const User = sequelize.define('user', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  }
}, {
  timestamps: true,
  tableName: 'users'
});

// Sincronização com o banco de dados
sequelize.sync()
  .then(() => {
    console.log("Tabelas sincronizadas com sucesso.");
  })
  .catch((err) => {
    console.error("Erro ao sincronizar as tabelas:", err);
  });

// =================== ROTAS DA API ===================

// === Rotas para Items do Cardápio ===
app.post("/menuItem", async (req, res) => {
  try {
    const novoItem = await MenuItem.create(req.body);
    res.status(201).json(novoItem);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/menuItems", async (req, res) => {
  try {
    const items = await MenuItem.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/menuItem/:id", async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (item) {
      res.json(item);
    } else {
      res.status(404).json({ error: "Item não encontrado" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar um item do cardápio
app.put("/menuItem/:id", async (req, res) => {
  try {
    const [updated] = await MenuItem.update(req.body, {
      where: { id: req.params.id }
    });
    if (updated) {
      const updatedItem = await MenuItem.findByPk(req.params.id);
      res.json(updatedItem);
    } else {
      res.status(404).json({ error: "Item não encontrado" });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Deletar um item do cardápio
app.delete("/menuItem/:id", async (req, res) => {
  try {
    const deleted = await MenuItem.destroy({
      where: { id: req.params.id }
    });
    if (deleted) {
      res.status(204).send();
    } else {
      res.status(404).json({ error: "Item não encontrado" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// === Rotas para Cardápio Diário ===
app.post("/cardapio", async (req, res) => {
  try {
    const novoCardapio = await DailyMenu.create(req.body);
    res.status(201).json(novoCardapio);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/cardapio/dia/:data", async (req, res) => {
  try {
    const cardapios = await DailyMenu.findAll({
      where: { data: req.params.data }
    });
    res.json(cardapios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/cardapio/mes/:ano/:mes", async (req, res) => {
  const { ano, mes } = req.params;
  try {
    const cardapios = await DailyMenu.findAll({
      where: {
        [Sequelize.Op.and]: [
          sequelize.where(sequelize.fn('YEAR', sequelize.col('data')), ano),
          sequelize.where(sequelize.fn('MONTH', sequelize.col('data')), mes)
        ]
      }
    });
    res.json(cardapios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar um cardápio
app.put("/cardapio/:id", async (req, res) => {
  try {
    const [updated] = await DailyMenu.update(req.body, {
      where: { id: req.params.id }
    });
    if (updated) {
      const updatedCardapio = await DailyMenu.findByPk(req.params.id);
      res.json(updatedCardapio);
    } else {
      res.status(404).json({ error: "Cardápio não encontrado" });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Deletar um cardápio
app.delete("/cardapio/:id", async (req, res) => {
  try {
    const deleted = await DailyMenu.destroy({
      where: { id: req.params.id }
    });
    if (deleted) {
      res.status(204).send();
    } else {
      res.status(404).json({ error: "Cardápio não encontrado" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== NOVA ROTA ATÔMICA: Adicionar item ao cardápio do dia+período =====
app.post("/cardapio/add-item", async (req, res) => {
  const { data, periodo, item } = req.body;
  
  // validar inputs
  if (!data || !periodo || !item) {
    return res.status(400).json({ error: 'data, periodo e item são obrigatórios' });
  }

  const t = await sequelize.transaction();
  try {
    // tenta encontrar cardápio existente para o dia+periodo
    let card = await DailyMenu.findOne(
      { where: { data, periodo }, transaction: t, lock: t.LOCK.UPDATE }
    );

    if (card) {
      // se existe, atualiza adicionando o item
      const itensAtuais = Array.isArray(card.itens) ? card.itens : [];
      itensAtuais.push(item);
      await card.update({ itens: itensAtuais }, { transaction: t });
    } else {
      // se não existe, cria novo cardápio com o item
      card = await DailyMenu.create(
        { data, periodo, itens: [item] },
        { transaction: t }
      );
    }

    await t.commit();
    res.status(200).json(card);
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: error.message });
  }
});

// === Rotas para Alergias ===
app.post("/alergia", async (req, res) => {
  try {
    const novaAlergia = await Allergen.create(req.body);
    res.status(201).json(novaAlergia);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/alergias", async (req, res) => {
  try {
    const alergias = await Allergen.findAll();
    res.json(alergias);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar uma alergia
app.put("/alergia/:id", async (req, res) => {
  try {
    const [updated] = await Allergen.update(req.body, {
      where: { id: req.params.id }
    });
    if (updated) {
      const updatedAlergia = await Allergen.findByPk(req.params.id);
      res.json(updatedAlergia);
    } else {
      res.status(404).json({ error: "Alergia não encontrada" });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Deletar uma alergia
app.delete("/alergia/:id", async (req, res) => {
  try {
    const deleted = await Allergen.destroy({
      where: { id: req.params.id }
    });
    if (deleted) {
      res.status(204).send();
    } else {
      res.status(404).json({ error: "Alergia não encontrada" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rota para filtrar itens sem determinada alergia
app.get("/menuItems/sem-alergia/:alergia", async (req, res) => {
  try {
    const items = await MenuItem.findAll({
      where: sequelize.literal(`NOT JSON_CONTAINS(alergenos, '"${req.params.alergia}"')`)
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =================== AUTENTICAÇÃO SIMPLES (SEM BCRYPT/JWT) ===================

// Registrar usuário (senha em texto simples)  
app.post('/register', async (req, res) => {
  try {
    const { nome, email, password } = req.body;
    if (!nome || !email || !password) return res.status(400).json({ error: 'nome, email e password são obrigatórios' });

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email já cadastrado' });

    const user = await User.create({ nome, email, password });
    const { password: _p, ...userSafe } = user.toJSON();
    res.status(201).json(userSafe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login simples — compara email e password em texto
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email e password são obrigatórios' });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });

    if (user.password !== password) return res.status(401).json({ error: 'Credenciais inválidas' });

    const { password: _p, ...userSafe } = user.toJSON();
    res.json(userSafe);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lista usuários (para testes)
app.get('/users', async (req, res) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ['password'] } });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Atualizar usuário (sem alterar senha a não ser que enviado)
app.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const payload = { ...req.body };

    // se enviar password vazio, remove para não sobrescrever
    if (payload.password === undefined) delete payload.password;

    const [updated] = await User.update(payload, { where: { id } });
    if (!updated) return res.status(404).json({ error: 'Usuário não encontrado' });

    const updatedUser = await User.findByPk(id, { attributes: { exclude: ['password'] } });
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Deletar usuário
app.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
