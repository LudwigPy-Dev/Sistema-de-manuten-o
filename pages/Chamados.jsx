import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import { Badge, Campo, Opcoes, Tabela } from '../components/Ui';

const API_URL = 'http://localhost:3000/api/chamados';
const API_URL_EQUIP = 'http://localhost:3000/api/equipamentos';

const PRIORIDADES = ['Baixa', 'Média', 'Alta', 'Urgente'];
const SITUACOES = ['Pendente', 'Em andamento', 'Concluído', 'Cancelado'];
const TECNICOS = ['Luiz', 'Carlos', 'Ana', 'Mariana'];

function formatarData(valor) {
  if (!valor) return '—';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? valor : data.toLocaleDateString('pt-BR');
}

export default function Chamados({chamados: chamadosProp, setChamados: setChamadosProp, perfil }) {
  const [chamadosInternos, setChamadosInternos] = useState([]);
  const chamados = chamadosProp ?? chamadosInternos;
  const setChamados = setChamadosProp ?? setChamadosInternos;
  const [equipamentos, SetEquipamentos] = useState()

  const [sit, setSit] = useState('');
  const [form, setForm] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const admin = perfil === 'Administrador';
  const gerencia = perfil !== 'Solicitante';

  const lista = chamados.filter((c) => !sit || c.situacao === sit);

  async function carregarChamados() {
    setCarregando(true);
    try {
      const res = await fetch(API_URL)
      const tasks = await res.json()
      setChamados(tasks)
    } catch (erro) {
      console.error('Erro ao buscar chamados:', erro);
    } finally {
      setCarregando(false);
    }
  }

  async function carregarEquipamentos() {
    setCarregando(true);
    try {
      const res = await fetch(API_URL_EQUIP)
      const equip = await res.json()
      SetEquipamentos(equip)
      console.log(equip)
      console.log(equipamentos)
    } catch (error) {
      console.error('Erro ao buscar equipamentos:', erro);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarChamados();
    carregarEquipamentos();
  }, []);

  async function salvar(ev) {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.target));

    const payload = {
      equipamento: d.equipamento ?? form.equipamento ?? '',
      problema: d.problema ?? form.problema ?? '',
      prioridade: d.prioridade ?? form.prioridade ?? 'Média',
      tecnico: d.tecnico ?? form.tecnico ?? '',
      situacao: d.situacao ?? form.situacao ?? 'Pendente',
    };

    try {
      if (form.id) {

        const res = await fetch(`${API_URL}/${form.id}`, {
          method: 'PUT',
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify(payload),
        })
        setChamados((l) => l.map((c) => (c.id === form.id ? { ...c, ...payload } : c)));
        
      } else {

        const res = await fetch(API_URL, {
          method: "POST",
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error('Falha ao criar chamado');
        await carregarChamados()
        
      }

      setForm(null);
    } catch (erro) {
      console.error('Erro ao salvar chamado:', erro);
    }
  }
  async function excluirChamado(id) {
    try {

      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      })
      setChamados((l) => l.filter((c) => c.id !== id));
      setForm(null);
    } catch (erro) {
      console.error('Erro ao excluir chamado:', erro);
    }
  }

  return (
    <>
      <div className="bar">
        <select value={sit} onChange={(e) => setSit(e.target.value)}>
          <option value="">Todas as situações</option>
          <Opcoes lista={SITUACOES} />
        </select>
        <span className="grow" />
        <button className="btn pri" onClick={() => setForm({})}>
          Abrir chamado
        </button>
      </div>

      <Tabela
        cab={['Nº', 'Equipamento', 'Problema', 'Prioridade', 'Técnico', 'Situação', 'Abertura', '']}
        n={lista.length}
        vazio={carregando ? 'Carregando chamados...' : 'Nenhum chamado nesta situação.'}
      >
        {lista.map((c) => (
          <tr key={c.id}>
            <td>{c.id}</td>
            <td>{c.equipamento || '—'}</td>
            <td>{c.problema}</td>
            <td><Badge texto={c.prioridade} /></td>
            <td>{c.tecnico || 'Não atribuído'}</td>
            <td><Badge texto={c.situacao} /></td>
            <td>{formatarData(c.abertura)}</td>
            <td className="act">
              {gerencia && (
                <>
                  <button className="btn lnk" onClick={() => setForm(c)}>
                    Gerenciar
                  </button>
                  <button className="btn lnk" onClick={() => excluirChamado(c.id)}>
                    Excluir
                  </button>
                </>
              )}
            </td>
          </tr>
        ))}
      </Tabela>

      {form && (
        <Modal titulo={form.id ? `Chamado ${form.id}` : 'Abrir chamado'} onClose={() => setForm(null)}>
          <form onSubmit={salvar}>
            <Campo label="Equipamento">
              {equipamentos.length > 0 ? (
                <select name="equipamento" defaultValue={form.equipamento} disabled={!!form.id}>
                  {equipamentos.map((e) => (
                    <option key={e.id} value={e.equipamento}>
                      {e.equipamento}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  name="equipamento"
                  defaultValue={form.equipamento}
                  disabled={!!form.id}
                  required
                />
              )}
            </Campo>

            <Campo label="Descrição do problema">
              <textarea name="problema" rows={3} defaultValue={form.problema} required />
            </Campo>

            <Campo label="Prioridade">
              <select name="prioridade" defaultValue={form.prioridade || 'Média'}>
                <Opcoes lista={PRIORIDADES} />
              </select>
            </Campo>

            {form.id && (
              <div className="dois">
                <Campo label="Técnico responsável">
                  <select name="tecnico" defaultValue={form.tecnico || ''} disabled={!admin}>
                    <option value="">Não atribuído</option>
                    <Opcoes lista={TECNICOS} />
                  </select>
                </Campo>

                <Campo label="Situação">
                  <select name="situacao" defaultValue={form.situacao}>
                    <Opcoes lista={SITUACOES} />
                  </select>
                </Campo>
              </div>
            )}

            <div className="rodape">
              {form.id && admin && (
                <button type="button" className="btn" onClick={() => excluirChamado(form.id)}>
                  Excluir
                </button>
              )}
              <button type="button" className="btn" onClick={() => setForm(null)}>
                Cancelar
              </button>
              <button className="btn pri">
                {form.id ? 'Salvar alterações' : 'Abrir chamado'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}