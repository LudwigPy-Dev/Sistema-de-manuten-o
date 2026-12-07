import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { equipamento, categoria, localizacao, situacao, fabricante, data_aq } = req.body;

    if (!equipamento || !localizacao) {
      return res.status(400).json({ error: 'Nome e localização são obrigatórios.' });
    }

    const [result] = await db.execute(
      `INSERT INTO equipamentos (equipamento, categoria, localizacao, situacao, fabricante, data_aq)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [equipamento, categoria, localizacao, situacao, fabricante || null, data_aq || null]
    );

    res.status(201).json({
      id: result.insertId,
      equipamento,
      categoria,
      localizacao,
      situacao,
      fabricante: fabricante || null,
      data_aq: data_aq || null,
      sucesso: true,
      mensagem: 'Equipamento cadastrado com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao cadastrar equipamento:', error);
    res.status(500).json({
      error: 'Erro interno no servidor',
      detalhe: error.message,
    });
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM equipamentos');
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar equipamentos:', error);
    res.status(500).json({
      error: 'Erro interno no servidor',
      detalhe: error.message,
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { equipamento, categoria, localizacao, situacao, fabricante, data_aq } = req.body;

    if (!equipamento || !localizacao) {
      return res.status(400).json({ error: 'Nome e localização são obrigatórios.' });
    }

    const [result] = await db.execute(
      `UPDATE equipamentos
       SET equipamento = ?, categoria = ?, localizacao = ?, situacao = ?, fabricante = ?, data_aq = ?
       WHERE id = ?`,
      [equipamento, categoria, localizacao, situacao, fabricante || null, data_aq || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Equipamento não encontrado!' });
    }

    res.json({
      id: Number(id),
      equipamento,
      categoria,
      localizacao,
      situacao,
      fabricante: fabricante || null,
      data_aq: data_aq || null,
      message: 'Equipamento atualizado com sucesso!',
    });
  } catch (error) {
    console.error('Erro ao atualizar equipamento:', error);
    res.status(500).json({
      error: 'Erro interno no servidor',
      detalhe: error.message,
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.execute('DELETE FROM equipamentos WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Equipamento não encontrado!' });
    }

    res.json({ message: 'Equipamento removido com sucesso!' });
  } catch (error) {
    console.error('Erro ao remover equipamento:', error);
    res.status(500).json({
      error: 'Erro interno no servidor',
      detalhe: error.message,
    });
  }
});

export default router;