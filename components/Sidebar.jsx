const itens = ['Dashboard', 'Equipamentos', 'Chamados', 'Manutenções'];

export default function Sidebar({ pagina, setPagina }) {
  return (
    <nav className="side">
      <div className="logo">Manutenção</div>
      {itens.map((i) => (
        <button key={i} className={'nav' + (pagina === i ? ' on' : '')} onClick={() => setPagina(i)}>{i}</button>
      ))}
    </nav>
  );
}
