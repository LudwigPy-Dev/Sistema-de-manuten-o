const tom = { Ativo: 'ok', Concluído: 'ok', 'Em andamento': 'info', Preventiva: 'info', Pendente: 'warn', 'Em manutenção': 'warn', Média: 'warn', Corretiva: 'warn', 'Com problema': 'err', Alta: 'err' };

export const Badge = ({ texto }) => <span className={'badge ' + (tom[texto] || '')}>{texto}</span>;

export const Campo = ({ label, className = '', children }) => (
  <label className={'campo ' + className}><span>{label}</span>{children}</label>
);

export const Opcoes = ({ lista }) => lista.map((o) => <option key={o}>{o}</option>);

export function Tabela({ cab, n, vazio = 'Nada por aqui ainda.', children }) {
  return (
    <div className="tw">
      <table>
        <thead><tr>{cab.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
        <tbody>{n === 0 ? <tr><td className="vazio" colSpan={cab.length}>{vazio}</td></tr> : children}</tbody>
      </table>
    </div>
  );
}
