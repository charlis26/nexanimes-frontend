// Importa hooks do React
import { useEffect, useMemo, useState } from "react";

// Importa hook de navegação e leitura da URL
import {
  useLocation,
  useNavigate
} from "react-router-dom";

// Importa o cabeçalho
import Header from "../components/Header.jsx";

// Importa o card reutilizável
import MediaCard from "../components/MediaCard.jsx";

// Importa as funções da API
import {
  getAnimes,
  searchAnimes
} from "../services/api.js";

function AnimesList() {

  // Navegação
  const navigate = useNavigate();

  // URL atual
  const location = useLocation();

  // Parâmetros da URL
  const searchParams = useMemo(() => {
    return new URLSearchParams(location.search);
  }, [location.search]);

  // Página atual
  const page = Number(searchParams.get("page") || 1);

  // Filtros
  const letter = searchParams.get("letter") || "";
  const genre = searchParams.get("genre") || "";
  const type = searchParams.get("type") || "";

  // =========================
  // ESTADOS
  // =========================

  const [animes, setAnimes] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [totalPages, setTotalPages] = useState(1);

  // BUSCA

  const [searchResponse, setSearchResponse] = useState(null);

  const [searchState, setSearchState] = useState({
    loading: false,
    error: "",
    query: ""
  });

  // Detecta modo busca

  const isSearchMode = useMemo(() => {
    return Boolean(
      searchState.query &&
      searchState.query.trim()
    );
  }, [searchState.query]);

  // =========================
  // FETCH PRINCIPAL
  // =========================

  useEffect(() => {

    async function fetchData() {

      try {

        setLoading(true);

        setError("");

        let response;

        // =========================
        // MODO BUSCA
        // =========================

        if (isSearchMode) {

          response = await searchAnimes({
            query: searchState.query,
            page
          });

        }

        // =========================
        // MODO LISTA NORMAL
        // =========================

        else {

          response = await getAnimes({
            page,
            letter,
            genre,
            type
          });

        }

        setAnimes(response?.data || []);

        setTotalPages(
          Number(response?.totalPages || 1)
        );

      } catch (err) {

        setError(
          "Não foi possível carregar os animes."
        );

        console.error(err);

      } finally {

        setLoading(false);

      }

    }

    fetchData();

  }, [
    page,
    letter,
    genre,
    type,
    isSearchMode,
    searchState.query
  ]);

  // =========================
  // PAGINAÇÃO
  // =========================

  const visiblePages = useMemo(() => {

    const pages = [];

    const start = Math.max(1, page - 2);

    const end = Math.min(
      totalPages,
      page + 2
    );

    for (
      let current = start;
      current <= end;
      current += 1
    ) {
      pages.push(current);
    }

    return pages;

  }, [page, totalPages]);

  function goToPage(targetPage) {

    const params =
      new URLSearchParams();

    params.set(
      "page",
      String(targetPage)
    );

    if (letter) {
      params.set("letter", letter);
    }

    if (genre) {
      params.set("genre", genre);
    }

    if (type) {
      params.set("type", type);
    }

    navigate(
      `/animes?${params.toString()}`
    );

  }

  // =========================
  // UI
  // =========================

  return (
    <div className="app-container">

      <Header
        onSearchResultsChange={
          setSearchResponse
        }
        onSearchStateChange={
          setSearchState
        }
      />

      <main className="home-page">

        <section className="main-column">

          <section className="content-section">

            <div className="section-header">

              <div>

                <h2 className="section-title">

                  {isSearchMode
                    ? "Resultados da busca"
                    : "Lista de Animes"}

                </h2>

                <p className="section-subtitle">

                  Página {page} de {totalPages}

                </p>

              </div>

            </div>

            {loading && (
              <p className="status-message">
                Carregando animes...
              </p>
            )}

            {error && (
              <p className="status-message error-message">
                {error}
              </p>
            )}

            {!loading && !error && (

              <>
                <div className="recent-grid">

                  {animes.map(
                    (anime, index) => (

                      <MediaCard
                        key={
                          anime.id ||
                          anime.link ||
                          index
                        }
                        item={anime}
                        compact={true}
                        navigateTo={`/anime/${anime.slug}`}
                      />

                    )
                  )}

                </div>

                <div className="pagination-bar">

                  <button
                    className="pagination-button"
                    type="button"
                    disabled={page === 1}
                    onClick={() =>
                      goToPage(page - 1)
                    }
                  >
                    Anterior
                  </button>

                  <div className="pagination-pages">

                    {visiblePages.map(
                      (pageNumber) => (

                        <button
                          key={pageNumber}
                          type="button"
                          className={`pagination-page-button ${
                            pageNumber === page
                              ? "active"
                              : ""
                          }`}
                          onClick={() =>
                            goToPage(pageNumber)
                          }
                        >
                          {pageNumber}
                        </button>

                      )
                    )}

                  </div>

                  <button
                    className="pagination-button"
                    type="button"
                    disabled={
                      page === totalPages
                    }
                    onClick={() =>
                      goToPage(page + 1)
                    }
                  >
                    Próxima
                  </button>

                </div>

              </>
            )}

          </section>

        </section>

      </main>

    </div>
  );

}

export default AnimesList;