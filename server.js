import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';

const app = express();
app.use(express.json());

// Conexão com o MongoDB
mongoose.connect(process.env.MONGODB_URI, { dbName: 'Aulas' })
  .then(() => console.log('Conectado ao MongoDB'))
  .catch(err => console.error('Erro ao conectar ao MongoDB:', err.message));

// Modelo movimentação
const movimentacaoSchema = new mongoose.Schema({
  descricao: { type: String, required: true, trim: true },
  valor: { type: Number, required: true, min: 0 },
  tipo: { type: String, required: true, enum: ['receita', 'despesa'] },
  categoria: { type: String, required: true, enum: ['salario', 'freelance', 'alimentacao', 'transporte', 'moradia', 'lazer', 'saude', 'outros'], trim: true },
  data: { type: Date, required: true }
}, { collection: 'AtividadeAula2', timestamps: true });

const Movimentacao = mongoose.model('Movimentacao', movimentacaoSchema, 'AtividadeAula2');

// Rota inicial
app.get('/', (req, res) => res.json({ msg: 'API rodando' }));

// Criar movimentação
app.post('/movimentacoes', async (req, res) => {
  try {
    const movimentacao = await Movimentacao.create(req.body);
    res.status(201).json(movimentacao);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar todas
app.get('/movimentacoes', async (req, res) => {
  try {
    const movimentacoes = await Movimentacao.find();
    res.json(movimentacoes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Filtrar por tipo
app.get('/movimentacoes/tipo/:tipo', async (req, res) => {
  try {
    const movimentacoes = await Movimentacao.find({ tipo: req.params.tipo });
    res.json(movimentacoes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Filtrar por categoria
app.get('/movimentacoes/categoria/:categoria', async (req, res) => {
  try {
    const movimentacoes = await Movimentacao.find({ categoria: req.params.categoria });
    res.json(movimentacoes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Filtrar por período
app.get('/movimentacoes/data/:inicio/:fim', async (req, res) => {
  try {
    const inicio = new Date(req.params.inicio);
    const fim = new Date(req.params.fim);

    const movimentacoes = await Movimentacao.find({
      data: {
        $gte: inicio,
        $lte: fim
      }
    });

    res.json(movimentacoes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Filtrar por uma data
app.get('/movimentacoes/data/:data', async (req, res) => {
  try {
    const inicio = new Date(req.params.data);
    const fim = new Date(req.params.data);

    fim.setDate(fim.getDate() + 1);

    const movimentacoes = await Movimentacao.find({
      data: {
        $gte: inicio,
        $lt: fim
      }
    });

    res.json(movimentacoes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Buscar por ID
app.get('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const movimentacao = await Movimentacao.findById(req.params.id);

    if (!movimentacao) {
      return res.status(404).json({ error: 'Movimentação não encontrada' });
    }

    res.json(movimentacao);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Atualizar movimentação
app.put('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const movimentacao = await Movimentacao.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true, overwrite: true }
    );

    if (!movimentacao) {
      return res.status(404).json({ error: 'Movimentação não encontrada' });
    }

    res.json(movimentacao);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Deletar movimentação
app.delete('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const movimentacao = await Movimentacao.findByIdAndDelete(req.params.id);

    if (!movimentacao) {
      return res.status(404).json({ error: 'Movimentação não encontrada' });
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Saldo
app.get('/saldo', async (req, res) => {
  try {
    const movimentacoes = await Movimentacao.find();

    let receitas = 0;
    let despesas = 0;

    movimentacoes.forEach(m => {
      if (m.tipo === 'receita') receitas += m.valor;
      if (m.tipo === 'despesa') despesas += m.valor;
    });

    res.json({
      receitas,
      despesas,
      saldo: receitas - despesas
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Iniciar servidor
app.listen(process.env.PORT, () =>
  console.log(`Servidor rodando na porta ${process.env.PORT}`)
);