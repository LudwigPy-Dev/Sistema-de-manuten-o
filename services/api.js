// Somente dados fictícios (front-end isolado).
// Quando o back-end estiver pronto, substituir os dados iniciais por chamadas fetch/axios.

export const perfis = ['Administrador', 'Técnico', 'Solicitante'];
export const categorias = ['Computador', 'Impressora', 'Projetor', 'Ar-condicionado', 'Rede'];
export const tecnicos = ['Ana Souza', 'Carlos Lima', 'Marina Alves'];
export const situacoesEquip = ['Ativo', 'Com problema', 'Em manutenção', 'Inativo'];
export const situacoesChamado = ['Pendente', 'Em andamento', 'Concluído', 'Cancelado'];
export const prioridades = ['Baixa', 'Média', 'Alta'];
export const tiposManutencao = ['Preventiva', 'Corretiva'];

export const equipamentosIniciais = [
  { id: 1, nome: 'Notebook Dell 5420', identificacao: 'PAT-0001', categoria: 'Computador', localizacao: 'Lab. Informática 1', fabricante: 'Dell', aquisicao: '2024-03-12', situacao: 'Ativo' },
  { id: 2, nome: 'Impressora HP M404', identificacao: 'PAT-0002', categoria: 'Impressora', localizacao: 'Secretaria', fabricante: 'HP', aquisicao: '2023-08-01', situacao: 'Com problema' },
  { id: 3, nome: 'Projetor Epson X49', identificacao: 'PAT-0003', categoria: 'Projetor', localizacao: 'Sala 12', fabricante: 'Epson', aquisicao: '2022-05-20', situacao: 'Ativo' },
  { id: 4, nome: 'Split 12000 BTUs', identificacao: 'PAT-0004', categoria: 'Ar-condicionado', localizacao: 'Biblioteca', fabricante: 'Samsung', aquisicao: '2021-11-03', situacao: 'Em manutenção' },
  { id: 5, nome: 'Switch 24 portas', identificacao: 'PAT-0005', categoria: 'Rede', localizacao: 'Sala de servidores', fabricante: 'TP-Link', aquisicao: '2024-01-15', situacao: 'Ativo' },
  { id: 6, nome: 'Desktop Lenovo M70', identificacao: 'PAT-0006', categoria: 'Computador', localizacao: 'Lab. Informática 2', fabricante: 'Lenovo', aquisicao: '2023-02-10', situacao: 'Com problema' },
];

export const chamadosIniciais = [
  { id: 1, equipamentoId: 2, descricao: 'Papel agarrando na bandeja', prioridade: 'Média', tecnico: 'Carlos Lima', situacao: 'Em andamento', data: '2026-11-25' },
  { id: 2, equipamentoId: 6, descricao: 'Não liga após queda de energia', prioridade: 'Alta', tecnico: '', situacao: 'Pendente', data: '2026-11-27' },
  { id: 3, equipamentoId: 4, descricao: 'Pingando água na parede', prioridade: 'Média', tecnico: 'Ana Souza', situacao: 'Em andamento', data: '2026-11-20' },
  { id: 4, equipamentoId: 3, descricao: 'Imagem com manchas', prioridade: 'Baixa', tecnico: 'Marina Alves', situacao: 'Concluído', data: '2026-11-10' },
];

export const manutencoesIniciais = [
  { id: 1, equipamentoId: 3, tipo: 'Corretiva', data: '2026-11-12', descricao: 'Troca da lâmpada', custo: 320, pecas: 'Lâmpada UHE', agendada: false },
  { id: 2, equipamentoId: 1, tipo: 'Preventiva', data: '2026-10-05', descricao: 'Limpeza interna e atualização', custo: 0, pecas: '', agendada: false },
  { id: 3, equipamentoId: 4, tipo: 'Preventiva', data: '2026-12-10', descricao: 'Limpeza de filtros e checagem de gás', custo: 180, pecas: '', agendada: true },
  { id: 4, equipamentoId: 5, tipo: 'Preventiva', data: '2026-12-18', descricao: 'Revisão de cabeamento', custo: 0, pecas: '', agendada: true },
];

export const hoje = () => new Date().toISOString().slice(0, 10);
export function fmtData(valor) {
  if (!valor) return '—';
  const texto = String(valor).slice(0, 10);
  const [ano, mes, dia] = texto.split('-');
  if (ano && mes && dia && texto.length === 10) {
    return `${dia}/${mes}/${ano}`;
  }
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? valor : data.toLocaleDateString('pt-BR');
}
export const moeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const proximoId = (lista) => Math.max(0, ...lista.map((i) => i.id)) + 1;
