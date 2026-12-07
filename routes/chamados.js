import express from "express"
import cors from "cors"
import { Router } from 'express';

const router = Router();
import { db } from '../db.js'

router.post('/', async (req, res) => {
    try {
        const { equipamento, problema, prioridade, tecnico, situacao } = req.body

        const [result] = await db.execute(
            `INSERT INTO chamados (equipamento, problema, prioridade, tecnico, situacao)
             VALUES (?, ?, ?, ?, ?)`,
            [equipamento, problema, prioridade, tecnico, situacao]
        );

    res.status(201).json({
      sucesso: true,
      mensagem: "Chamado cadastrado com sucesso.",
    });

    } catch (error) {
    console.error('erro ao criar chamado:', error);
    res.status(500).json({
        error: 'erro interno no servidor',
        detalhe: error.message
    });
}
})

router.get("/", async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM chamados')
        res.json(rows)
    } catch (error) {
        console.error('erro ao receber chamado:', error);
        res.status(500).json({
        error: 'erro interno no servidor',
        detalhe: error.message
    });
    }
})

router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { equipamento, problema, prioridade, tecnico, situacao } = req.body
        const [result] = await db.execute('UPDATE chamados SET equipamento = ?, problema = ?, prioridade = ?, tecnico = ?, situacao = ? WHERE id = ?',
            [equipamento, problema, prioridade, tecnico, situacao, id]
        )

        if(result.affectedRows === 0) {
            return res.status(404).json({error: "Tarefa não encontrada!"})
        }
        res.json({message: "Tarefa atualizada com sucesso!"})

    } catch (error) {
        console.error('erro ao alterar chamado:', error);
        res.status(500).json({
        error: 'erro interno no servidor',
        detalhe: error.message
    });
    }
})

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params
        const [result] = await db.execute("DELETE FROM chamados WHERE id = ?", [id])

        if(result.affectedRows === 0) {
            return res.status(404).json({error: "Tarefa não encontrada!"})
        }
        res.json({message: "Tarefa deletada com sucesso!"})

    } catch (error) {
        console.error('erro ao remover chamado:', error);
        res.status(500).json({
        error: 'erro interno no servidor',
        detalhe: error.message
    });
    }
})

export default router;