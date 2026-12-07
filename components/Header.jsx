import { perfis } from '../services/api';

// O seletor de perfil apenas simula o login para visualizar os níveis de acesso.
export default function Header({ titulo, perfil, setPerfil }) {
  return (
    <header className="head">
      <h1>{titulo}</h1>
      <label className="perfil">Perfil
        <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
          {perfis.map((p) => <option key={p}>{p}</option>)}
        </select>
      </label>
    </header>
  );
}
