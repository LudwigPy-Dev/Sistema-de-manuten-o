import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

function normalizarManutencao(row) {
  return {
    id: row.id,
    equipamentoId: row.equipamento_id,
    equipamento_id: row.equipamento_id,
    tipo: row.tipo,
    data: row.data ? String(row.data).slice(0, 10) : '',
    descricao: row.descricao,
    custo: Number(row.custo || 0),
    pecas: row.pecas || '',
    agendada: Boolean(row.agendada),
  };
}

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM manutencoes ORDER BY data DESC, id DESC');
    res.json(rows.map(normalizarManutencao));
  } catch (error) {
    console.error('Erro ao buscar manutenções:', error);
    res.status(500).json({ error: 'Erro interno no servidor', detalhe: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const equipamentoId = Number(req.body.equipamentoId ?? req.body.equipamento_id) || 0;
    const { tipo, data, descricao, pecas } = req.body;
    const custo = Number(req.body.custo) || 0;
    const agendada = req.body.agendada === true || req.body.agendada === 'on' || req.body.agendada === 1 ? 1 : 0;

    if (!tipo || !data || !descricao) {
      return res.status(400).json({ error: 'Tipo, data e descrição são obrigatórios.' });
    }

    const [result] = await db.execute(
      `INSERT INTO manutencoes (equipamento_id, tipo, data, descricao, custo, pecas, agendada)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [equipamentoId, tipo, data, descricao, custo, pecas || null, agendada]
    );

    res.status(201).json({
      id: result.insertId,
      equipamentoId,
      equipamento_id: equipamentoId,
      tipo,
      data: String(data).slice(0, 10),
      descricao,
      custo,
      pecas: pecas || '',
      agendada: Boolean(agendada),
    });
  } catch (error) {
    console.error('Erro ao cadastrar manutenção:', error);
    res.status(500).json({ error: 'Erro interno no servidor', detalhe: error.message });
  }
});

router.put('/:id/concluir', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.execute(
      'UPDATE manutencoes SET agendada = 0 WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Manutenção não encontrada.' });
    }

    res.json({ id: Number(id), agendada: false, message: 'Manutenção marcada como realizada.' });
  } catch (error) {
    console.error('Erro ao concluir manutenção:', error);
    res.status(500).json({ error: 'Erro interno no servidor', detalhe: error.message });
  }
});

export default router;