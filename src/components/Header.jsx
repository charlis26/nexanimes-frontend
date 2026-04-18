// Importa os hooks do React
import { useEffect, useRef, useState } from "react";

// Importa componentes do router
import { Link, useLocation } from "react-router-dom";

// Importa a logo
import logo from "../assets/logo-nexanimes.png";

// Importa a função de busca da API
import { searchAnimes } from "../services/api.js";

// Componente de cabeçalho principal
function Header({
  onSearchResultsChange = null,
  onSearchStateChange = null
}) {
  // Estado do texto digitado
  const [searchTerm, setSearchTerm] = useState("");

  // Estado local de carregamento da busca
  const [searchLoading, setSearchLoading] = useState(false);

  // Estado local de erro da busca
  const [searchError, setSearchError] = useState("");

  // Guarda o timer do debounce
  const debounceRef = useRef(null);

  // Guarda o último termo buscado
  const latestTermRef = useRef("");

  // Lê rota atual
  const location = useLocation();

  // Define se está na home
  const isHomePage = location.pathname === "/";

  // Busca automática com debounce
  useEffect(() => {
    // Limpa timer anterior
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Limpa erro local ao digitar
    setSearchError("");

    // Quando o campo estiver vazio, limpa os resultados no pai
    if (!searchTerm.trim()) {
      latestTermRef.current = "";

      if (typeof onSearchResultsChange === "function") {
        onSearchResultsChange(null);
      }

      if (typeof onSearchStateChange === "function") {
        onSearchStateChange({
          loading: false,
          error: "",
          query: ""
        });
      }

      setSearchLoading(false);
      return undefined;
    }

    // Informa ao pai que a busca começou
    if (typeof onSearchStateChange === "function") {
      onSearchStateChange({
        loading: true,
        error: "",
        query: searchTerm
      });
    }

    // Marca loading local
    setSearchLoading(true);

    // Agenda a busca
    debounceRef.current = setTimeout(async () => {
      try {
        // Guarda o termo atual
        latestTermRef.current = searchTerm;

        // Busca resultados reais na API
        const response = await searchAnimes({
          query: searchTerm,
          page: 1
        });

        // Ignora resposta antiga fora de ordem
        if (latestTermRef.current !== searchTerm) {
          return;
        }

        // Envia os resultados para o pai
        if (typeof onSearchResultsChange === "function") {
          onSearchResultsChange(response);
        }

        // Atualiza estado no pai
        if (typeof onSearchStateChange === "function") {
          onSearchStateChange({
            loading: false,
            error: "",
            query: searchTerm
          });
        }

        // Finaliza loading local
        setSearchLoading(false);
      } catch (error) {
        // Monta mensagem amigável
        const message = "Não foi possível buscar animes agora.";

        // Salva erro local
        setSearchError(message);

        // Informa erro ao pai
        if (typeof onSearchStateChange === "function") {
          onSearchStateChange({
            loading: false,
            error: message,
            query: searchTerm
          });
        }

        // Zera resultados no pai
        if (typeof onSearchResultsChange === "function") {
          onSearchResultsChange({
            success: true,
            type: "anime_search",
            query: searchTerm,
            page: 1,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
            total: 0,
            data: []
          });
        }

        // Finaliza loading local
        setSearchLoading(false);

        // Log útil para debug
        console.error(error);
      }
    }, 500);

    // Limpa timer ao desmontar ou mudar o termo
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [searchTerm, onSearchResultsChange, onSearchStateChange]);

  return (
    <header className="header">
      <div className="brand-block">
        {/* Logo clicável */}
        <Link
          to="/"
          className="logo-link"
          aria-label="Ir para a página inicial"
        >
          <img
            src={logo}
            alt="NexAnimes"
            className="logo-image"
          />
        </Link>

      </div>

      <div className="header-actions">
        <div className="search-box">
          <input
            className="search-input"
            type="text"
            placeholder="Buscar anime..."
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
            }}
          />

          <button
            className="search-button"
            type="button"
            aria-label="Buscar animes"
          >
            {searchLoading ? "..." : "🔍"}
          </button>
        </div>

        {searchError && (
          <p className="header-search-error">
            {searchError}
          </p>
        )}
      </div>
    </header>
  );
}

export default Header;