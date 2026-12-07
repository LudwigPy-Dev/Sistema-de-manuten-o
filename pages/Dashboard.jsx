import { useState, useEffect, useCallback } from 'react';
import { Badge, Tabela } from '../components/Ui';
import { fmtData } from '../services/api';

const API_CHAMADOS = 'http://localhost:3000/api/chamados';
const API_EQUIPAMENTOS = 'http://localhost:3000/api/equipamentos';
const API_MANUTENCOES = 'http://localhost:3000/api/manutencoes';

function obterDataChamado(c) {
  return String(c?.data ?? c?.abertura ?? '');
}

export default function Dashboard({
  equipamentos: equipamentosProp,
  chamados: chamadosProp,
  manutencoes: manutencoesProp,
}) {
  const [equipamentosInternos, setEquipamentosInternos] = useState([]);
  const [chamadosInternos, setChamadosInternos] = useState([]);
  const [manutencoesInternas, setManutencoesInternas] = useState([]);
  const [carregando, setCarregando] = useState(false);

  const equipamentos = equipamentosProp ?? equipamentosInternos;
  const chamados = chamadosProp ?? chamadosInternos;
  const manutencoes = manutencoesProp ?? manutencoesInternas;

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    try {
      const requisicoes = [
        chamadosProp === undefined ? fetch(API_CHAMADOS) : Promise.resolve(null),
        equipamentosProp === undefined ? fetch(API_EQUIPAMENTOS) : Promise.resolve(null),
        manutencoesProp === undefined ? fetch(API_MANUTENCOES) : Promise.resolve(null),
      ];

      const [resChamados, resEquip, resManut] = await Promise.all(requisicoes);

      if (resChamados) {
        if (!resChamados.ok) throw new Error('Falha ao buscar chamados');
        const dadosChamados = await resChamados.json();
        setChamadosInternos(Array.isArray(dadosChamados) ? dadosChamados : []);
      }

      if (resEquip) {
        if (!resEquip.ok) throw new Error('Falha ao buscar equipamentos');
        const dadosEquip = await resEquip.json();
        setEquipamentosInternos(Array.isArray(dadosEquip) ? dadosEquip : []);
      }

      if (resManut) {
        if (!resManut.ok) throw new Error('Falha ao buscar manutenções');
        const dadosManut = await resManut.json();
        setManutencoesInternas(Array.isArray(dadosManut) ? dadosManut : []);
      }
    } catch (erro) {
      console.error('Erro ao carregar dados do dashboard:', erro);
    } finally {
      setCarregando(false);
    }
  }, [chamadosProp, equipamentosProp, manutencoesProp]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const nome = (id) => {
    const encontrado = equipamentos.find((e) => Number(e.id) === Number(id));
    return encontrado?.equipamento || encontrado?.nome || '—';
  };

  const resumo = [
    ['Equipamentos cadastrados', equipamentos.length],
    ['Equipamentos com problemas', equipamentos.filter((e) => e.situacao === 'Com problema').length],
    ['Chamados pendentes', chamados.filter((c) => c.situacao === 'Pendente').length],
    ['Preventivas agendadas', manutencoes.filter((m) => m.agendada && m.tipo === 'Preventiva').length],
  ];

  const recentes = [...chamados]
    .sort((a, b) => obterDataChamado(b).localeCompare(obterDataChamado(a)))
    .slice(0, 5);

  return (
    <>
      <div className="bar">
        <span className="grow" />
        <button type="button" className="btn" onClick={carregarDados} disabled={carregando}>
          {carregando ? 'Atualizando...' : 'Atualizar'}
        </button>
      </div>

      <div className="stats">
        {resumo.map(([rotulo, valor]) => (
          <div className="stat" key={rotulo}>
            <b>{valor}</b>
            {rotulo}
          </div>
        ))}
      </div>

      <h2>Chamados mais recentes</h2>
      <Tabela
        cab={['Equipamento', 'Problema', 'Prioridade', 'Situação', 'Abertura']}
        n={recentes.length}
        vazio={carregando ? 'Carregando chamados...' : 'Nenhum chamado aberto.'}
      >
        {recentes.map((c) => {
          const dataChamado = obterDataChamado(c);
          const equipTexto = c.equipamento || nome(c.equipamentoId ?? c.equipamento_id);
          return (
            <tr key={c.id}>
              <td>{equipTexto}</td>
              <td>{c.descricao ?? c.problema}</td>
              <td><Badge texto={c.prioridade} /></td>
              <td><Badge texto={c.situacao} /></td>
              <td>{fmtData(dataChamado)}</td>
            </tr>
          );
        })}
      </Tabela>
    </>
  );
}