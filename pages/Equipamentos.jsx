import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { Badge, Campo, Opcoes, Tabela } from '../components/Ui';

const API_URL = 'http://localhost:3000/api/equipamentos';

const CATEGORIAS = ['Informática', 'Impressão', 'Rede', 'Refrigeração', 'Outros'];
const SITUACOES_EQUIP = ['Operacional', 'Em manutenção', 'Inativo'];

function formatarData(valor) {
  if (!valor) return '—';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? valor : data.toLocaleDateString('pt-BR');
}

function formatarMoeda(valor) {
  const numero = Number(valor || 0);
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function obterNome(item) {
  return item?.nome ?? item?.equipamento ?? '';
}

export default function Equipamentos({
  equipamentos: equipamentosProp,
  setEquipamentos: setEquipamentosProp,
  manutencoes = [],
  perfil,
}) {
  const [equipamentosInternos, setEquipamentosInternos] = useState([]);
  const equipamentos = equipamentosProp ?? equipamentosInternos;
  const setEquipamentos = setEquipamentosProp ?? setEquipamentosInternos;

  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState('');
  const [sit, setSit] = useState('');
  const [form, setForm] = useState(null);
  const [hist, setHist] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const admin = perfil === 'Administrador';

  const lista = equipamentos.filter(
    (e) =>
      (obterNome(e) + (e.identificacao || '')).toLowerCase().includes(busca.toLowerCase()) &&
      (!cat || e.categoria === cat) &&
      (!sit || e.situacao === sit)
  );

  const feitas = hist
    ? manutencoes.filter((m) => m.equipamentoId === hist.id && !m.agendada)
    : [];

  async function carregarEquipamentos() {
    setCarregando(true);
    try {
      const resultado = await fetch(API_URL);
      if (!resultado.ok) throw new Error('Falha ao buscar equipamentos');
      const equip = await resultado.json();
      setEquipamentos(equip);
    } catch (erro) {
      console.error('Erro ao buscar equipamentos:', erro);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarEquipamentos();
  }, []);

  async function salvar(ev) {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.target));
    const nomeFinal = d.nome ?? obterNome(form);

    const payload = {
      nome: nomeFinal,
      equipamento: nomeFinal,
      categoria: d.categoria ?? form.categoria ?? CATEGORIAS[0],
      localizacao: d.localizacao ?? form.localizacao ?? '',
      fabricante: d.fabricante ?? form.fabricante ?? '',
      data_aq: d.data_aq || form.data_aq || null,
      situacao: d.situacao ?? form.situacao ?? SITUACOES_EQUIP[0],
    };

    try {
      if (form.id) {
        const res = await fetch(`${API_URL}/${form.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Falha ao atualizar equipamento');

        const atualizado = await res.json().catch(() => null);
        setEquipamentos((l) =>
          l.map((x) => (x.id === form.id ? (atualizado ? { ...x, ...atualizado } : { ...x, ...payload }) : x))
        );
      } else {
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Falha ao criar equipamento');

        const criado = await res.json().catch(() => null);
        if (criado?.id) {
          setEquipamentos((l) => [...l, criado]);
        } else {
          await carregarEquipamentos();
        }
      }

      setForm(null);
    } catch (erro) {
      console.error('Erro ao salvar equipamento:', erro);
    }
  }

  async function excluir(e) {
    const nomeItem = obterNome(e);
    if (!window.confirm(`Excluir ${nomeItem}?`)) return;

    try {
      const res = await fetch(`${API_URL}/${e.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Falha ao excluir equipamento');

      setEquipamentos((l) => l.filter((x) => x.id !== e.id));
    } catch (erro) {
      console.error('Erro ao excluir equipamento:', erro);
    }
  }

  return (
    <>
      <div className="bar">
        <input
          className="grow"
          placeholder="Buscar por nome ou identificação"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas as categorias</option>
          <Opcoes lista={CATEGORIAS} />
        </select>
        <select value={sit} onChange={(e) => setSit(e.target.value)}>
          <option value="">Todas as situações</option>
          <Opcoes lista={SITUACOES_EQUIP} />
        </select>
        {admin && (
          <button className="btn pri" onClick={() => setForm({})}>
            Novo equipamento
          </button>
        )}
      </div>

      <Tabela
        cab={['Equipamento', 'id', 'Categoria', 'Localização', 'Situação', '']}
        n={lista.length}
        vazio={carregando ? 'Carregando equipamentos...' : 'Nenhum equipamento encontrado.'}
      >
        {lista.map((e) => (
          <tr key={e.id}>
            <td>{obterNome(e)}</td>
            <td>{e.id}</td>
            <td>{e.categoria}</td>
            <td>{e.localizacao}</td>
            <td><Badge texto={e.situacao} /></td>
            <td className="act">
              <button className="btn lnk" onClick={() => setHist(e)}>
                Histórico
              </button>
              {admin && (
                <>
                  <button className="btn lnk" onClick={() => setForm(e)}>
                    Editar
                  </button>
                  <button className="btn lnk del" onClick={() => excluir(e)}>
                    Excluir
                  </button>
                </>
              )}
            </td>
          </tr>
        ))}
      </Tabela>

      {form && (
        <Modal titulo={form.id ? 'Editar equipamento' : 'Novo equipamento'} onClose={() => setForm(null)}>
          <form onSubmit={salvar}>
            <Campo label="Nome do equipamento">
              <input name="nome" defaultValue={obterNome(form)} required />
            </Campo>
            <div className="dois">
              <Campo label="Categoria">
                <select name="categoria" defaultValue={form.categoria || CATEGORIAS[0]}>
                  <Opcoes lista={CATEGORIAS} />
                </select>
              </Campo>
              <Campo label="Localização">
                <input name="localizacao" defaultValue={form.localizacao} required />
              </Campo>
              <Campo label="Fabricante">
                <input name="fabricante" defaultValue={form.fabricante} />
              </Campo>
              <Campo label="Data de aquisição">
                <input type="date" name="data_aq" defaultValue={form.data_aq} />
              </Campo>
              <Campo label="Situação">
                <select name="situacao" defaultValue={form.situacao || SITUACOES_EQUIP[0]}>
                  <Opcoes lista={SITUACOES_EQUIP} />
                </select>
              </Campo>
            </div>
            <div className="rodape">
              <button type="button" className="btn" onClick={() => setForm(null)}>
                Cancelar
              </button>
              <button className="btn pri">Salvar equipamento</button>
            </div>
          </form>
        </Modal>
      )}

      {hist && (
        <Modal titulo={`Histórico: ${obterNome(hist)}`} onClose={() => setHist(null)}>
          <Tabela
            cab={['Data', 'Tipo', 'Serviço', 'Custo']}
            n={feitas.length}
            vazio="Nenhuma manutenção registrada."
          >
            {feitas.map((m) => (
              <tr key={m.id}>
                <td>{formatarData(m.data)}</td>
                <td><Badge texto={m.tipo} /></td>
                <td>{m.descricao}</td>
                <td>{formatarMoeda(m.custo)}</td>
              </tr>
            ))}
          </Tabela>
        </Modal>
      )}
    </>
  );
}