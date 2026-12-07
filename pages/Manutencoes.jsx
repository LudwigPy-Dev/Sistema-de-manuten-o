import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { Badge, Campo, Opcoes, Tabela } from '../components/Ui';

const API_URL = 'http://localhost:3000/api/manutencoes';
const API_URL_EQUIP = 'http://localhost:3000/api/equipamentos';

const TIPOS_MANUTENCAO = ['Preventiva', 'Corretiva', 'Limpeza', 'Atualização', 'Outros'];

function hoje() {
  return new Date().toISOString().slice(0, 10);
}

function formatarData(valor) {
  if (!valor) return '—';
  const texto = String(valor).slice(0, 10);
  const [ano, mes, dia] = texto.split('-');
  if (ano && mes && dia && texto.length === 10) {
    return `${dia}/${mes}/${ano}`;
  }
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? valor : data.toLocaleDateString('pt-BR');
}

function formatarMoeda(valor) {
  const numero = Number(valor || 0);
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function obterEquipamentoId(m) {
  return Number(m.equipamentoId ?? m.equipamento_id);
}

function obterNomeEquipamento(equip) {
  return equip?.equipamento ?? equip?.nome ?? '—';
}

export default function Manutencoes({
  equipamentos: equipamentosProp,
  manutencoes: manutencoesProp,
  setManutencoes: setManutencoesProp,
  perfil,
}) {
  const [manutencoesInternas, setManutencoesInternas] = useState([]);
  const [equipamentosInternos, setEquipamentosInternos] = useState([]);

  const manutencoes = manutencoesProp ?? manutencoesInternas;
  const setManutencoes = setManutencoesProp ?? setManutencoesInternas;
  const equipamentos = equipamentosProp ?? equipamentosInternos;

  const [aberto, setAberto] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const pode = perfil !== 'Solicitante';

  const nomeEquipamento = (id) => {
    const encontrado = equipamentos.find((e) => Number(e.id) === Number(id));
    return encontrado ? obterNomeEquipamento(encontrado) : '—';
  };

  const feitas = manutencoes
    .filter((m) => !m.agendada)
    .sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));

  const futuras = manutencoes
    .filter((m) => Boolean(m.agendada))
    .sort((a, b) => String(a.data || '').localeCompare(String(b.data || '')));

  async function carregarManutencoes() {
    setCarregando(true);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Falha ao buscar manutenções');
      const dados = await res.json();
      setManutencoes(dados);
    } catch (erro) {
      console.error('Erro ao buscar manutenções:', erro);
    } finally {
      setCarregando(false);
    }
  }

  async function carregarEquipamentos() {
    try {
      const res = await fetch(API_URL_EQUIP);
      if (!res.ok) throw new Error('Falha ao buscar equipamentos');
      const equip = await res.json();
      setEquipamentosInternos(equip);
    } catch (erro) {
      console.error('Erro ao buscar equipamentos:', erro);
    }
  }

  useEffect(() => {
    carregarManutencoes();
    carregarEquipamentos();
  }, []);

  async function salvar(ev) {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.target));

    const payload = {
      equipamentoId: Number(d.equipamentoId) || 0,
      equipamento_id: Number(d.equipamentoId) || 0,
      tipo: d.tipo || TIPOS_MANUTENCAO[0],
      data: d.data || hoje(),
      descricao: d.descricao,
      custo: Number(d.custo) || 0,
      pecas: d.pecas || '',
      agendada: d.agendada === 'on',
    };

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Falha ao salvar manutenção');

      const criada = await res.json().catch(() => null);
      if (criada?.id) {
        setManutencoes((l) => [...l, criada]);
      } else {
        await carregarManutencoes();
      }

      setAberto(false);
    } catch (erro) {
      console.error('Erro ao salvar manutenção:', erro);
    }
  }

  async function concluir(id) {
    try {
      const res = await fetch(`${API_URL}/${id}/concluir`, {
        method: 'PUT',
      });
      if (!res.ok) throw new Error('Falha ao marcar manutenção como realizada');

      setManutencoes((l) => l.map((m) => (m.id === id ? { ...m, agendada: false } : m)));
    } catch (erro) {
      console.error('Erro ao concluir manutenção:', erro);
    }
  }

  return (
    <>
      <div className="bar">
        <h2 className="grow" style={{ margin: 0 }}>Agendadas</h2>
        {pode && (
          <button className="btn pri" onClick={() => setAberto(true)}>
            Registrar manutenção
          </button>
        )}
      </div>

      <Tabela
        cab={['Data', 'Equipamento', 'Tipo', 'Serviço', '']}
        n={futuras.length}
        vazio={carregando ? 'Carregando manutenções...' : 'Nenhuma manutenção agendada.'}
      >
        {futuras.map((m) => (
          <tr key={m.id}>
            <td>{formatarData(m.data)}</td>
            <td>{nomeEquipamento(obterEquipamentoId(m))}</td>
            <td><Badge texto={m.tipo} /></td>
            <td>{m.descricao}</td>
            <td className="act">
              {pode && (
                <button className="btn lnk" onClick={() => concluir(m.id)}>
                  Marcar como realizada
                </button>
              )}
            </td>
          </tr>
        ))}
      </Tabela>

      <h2>Realizadas</h2>
      <Tabela
        cab={['Data', 'Equipamento', 'Tipo', 'Serviço', 'Peças', 'Custo']}
        n={feitas.length}
        vazio={carregando ? 'Carregando manutenções...' : 'Nenhuma manutenção registrada.'}
      >
        {feitas.map((m) => (
          <tr key={m.id}>
            <td>{formatarData(m.data)}</td>
            <td>{nomeEquipamento(obterEquipamentoId(m))}</td>
            <td><Badge texto={m.tipo} /></td>
            <td>{m.descricao}</td>
            <td>{m.pecas || '—'}</td>
            <td>{formatarMoeda(m.custo)}</td>
          </tr>
        ))}
      </Tabela>

      {aberto && (
        <Modal titulo="Registrar manutenção" onClose={() => setAberto(false)}>
          <form onSubmit={salvar}>
            <Campo label="Equipamento">
              {equipamentos.length > 0 ? (
                <select name="equipamentoId">
                  {equipamentos.map((e) => (
                    <option key={e.id} value={e.id}>
                      {obterNomeEquipamento(e)}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  name="equipamentoId"
                  placeholder="ID do equipamento"
                />
              )}
            </Campo>
            <div className="dois">
              <Campo label="Tipo">
                <select name="tipo">
                  <Opcoes lista={TIPOS_MANUTENCAO} />
                </select>
              </Campo>
              <Campo label="Data">
                <input type="date" name="data" defaultValue={hoje()} required />
              </Campo>
            </div>
            <Campo label="Descrição do serviço">
              <textarea name="descricao" rows={3} required />
            </Campo>
            <div className="dois">
              <Campo label="Custo (R$)">
                <input type="number" name="custo" min="0" step="0.01" />
              </Campo>
              <Campo label="Peças utilizadas">
                <input name="pecas" />
              </Campo>
            </div>
            <Campo label="Agendar para uma data futura" className="chk">
              <input type="checkbox" name="agendada" />
            </Campo>
            <div className="rodape">
              <button type="button" className="btn" onClick={() => setAberto(false)}>
                Cancelar
              </button>
              <button className="btn pri">Salvar manutenção</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}