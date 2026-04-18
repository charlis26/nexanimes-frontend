// Importa componentes de rota
import { Routes, Route } from "react-router-dom";
import Historico from "./pages/Historico.jsx";

// Importa páginas
import Home from "./pages/Home.jsx";
import AnimeDetails from "./pages/AnimeDetails.jsx";
import AnimesList from "./pages/AnimesList.jsx";
import MangaDetails from "./pages/MangaDetails.jsx";
import Reader from "./pages/Reader.jsx";
import Watch from "./pages/Watch.jsx";

// Componente principal
function App() {
  return (
    <Routes>
      {/* Home */}
      <Route path="/" element={<Home />} />

      <Route
      path="/historico/:tipo"
  element={<Historico />}
    />

      {/* Lista completa de animes */}
      <Route path="/animes" element={<AnimesList />} />

      {/* Detalhes do anime */}
      <Route path="/anime/:slug" element={<AnimeDetails />} />

      {/* Player interno do anime */}
      <Route
        path="/watch/:slug/:episode"
        element={<Watch />}
      />

      {/* Detalhes do mangá */}
      <Route path="/manga/:slug" element={<MangaDetails />} />

      {/* Leitor do capítulo */}
      <Route path="/leitor/:slug" element={<Reader />} />
    </Routes>
  );
}

// Exporta
export default App;