import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Equipamentos from './pages/Equipamentos';
import Chamados from './pages/Chamados';
import Manutencoes from './pages/Manutencoes';
import { equipamentosIniciais, chamadosIniciais, manutencoesIniciais } from './services/api';

const paginas = { Dashboard, Equipamentos, Chamados, 'Manutenções': Manutencoes };

export default function App() {
  const [pagina, setPagina] = useState('Dashboard');
  const [perfil, setPerfil] = useState('Administrador');
  const [equipamentos, setEquipamentos] = useState(equipamentosIniciais);
  const [chamados, setChamados] = useState(chamadosIniciais);
  const [manutencoes, setManutencoes] = useState(manutencoesIniciais);
  const Pagina = paginas[pagina];

  return (
    <div className="app">
      <Sidebar pagina={pagina} setPagina={setPagina} />
      <main className="main">
        <Header titulo={pagina} perfil={perfil} setPerfil={setPerfil} />
        <div className="page">
          <Pagina {...{ equipamentos, setEquipamentos, chamados, setChamados, manutencoes, setManutencoes, perfil }} />
        </div>
      </main>
    </div>
  );
}
