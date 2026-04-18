import { useNavigate } from "react-router-dom";

// Importa hooks do React
import { useEffect, useMemo, useState } from "react";

// Importa o cabeçalho
import Header from "../components/Header.jsx";

// Importa o card reutilizável
import MediaCard from "../components/MediaCard.jsx";

// Importa as funções da API
import { getAnimeHome, getAnimes } from "../services/api.js";

// Página inicial
function Home() {
  // Hook de navegação
  const navigate = useNavigate();

  // Estado dos blocos reais da home
  const [homeData, setHomeData] = useState({
    mostViewed: [],
    latestEpisodes: [],
    recentAnimes: [],
    popularSidebar: []
  });

  // =========================
  // HISTÓRICO DE EPISÓDIOS ASSISTIDOS
  // =========================
  const [watchHistory, setWatchHistory] = useState([]);

  // Estado de carregamento da home
  const [loading, setLoading] = useState(true);

  // Estado de erro da home
  const [error, setError] = useState("");

  // Estado da aba ativa
  const [activeSection, setActiveSection] = useState("anime");

  // Estado do resultado da busca
  const [searchResponse, setSearchResponse] = useState(null);

  // Estado visual da busca
  const [searchState, setSearchState] = useState({
    loading: false,
    error: "",
    query: ""
  });

  // Carrega os blocos reais da home ao abrir a página
  useEffect(() => {
    // Função assíncrona para buscar a home
    async function fetchHomeData() {
      try {
        // Inicia o carregamento
        setLoading(true);

        // Limpa erro anterior
        setError("");

        // Busca os dados reais da home
        const homeResponse = await getAnimeHome();

        // Fallback seguro para atualizações recentes
        let updatedItems =
          homeResponse?.data?.latestEpisodes || [];

        // Se a home não trouxer atualizações, usa o endpoint que já funciona
        if (!Array.isArray(updatedItems) || updatedItems.length === 0) {
          const updatedResponse = await getAnimes({
            page: 1,
            type: "updated"
          });

          updatedItems = Array.isArray(updatedResponse?.data)
            ? updatedResponse.data
            : [];
        }

        // Salva os blocos no estado
        setHomeData({
          mostViewed: homeResponse?.data?.mostViewed || [],
          latestEpisodes: updatedItems,
          recentAnimes: homeResponse?.data?.recentAnimes || [],
          popularSidebar: homeResponse?.data?.popularSidebar || []
        });
      } catch (err) {
        // Define erro amigável
        setError("Não foi possível carregar a home de animes.");

        // Mostra erro real no console
        console.error(err);
      } finally {
        // Finaliza o loading
        setLoading(false);
      }
    }

    // Executa a função
    fetchHomeData();
  }, []);

  // =========================
  // LÊ HISTÓRICO DO LOCALSTORAGE
  // =========================
  useEffect(() => {
    try {
      const historyKey = "watch_history_anime";

      const stored =
        JSON.parse(
          localStorage.getItem(historyKey)
        ) || [];

      setWatchHistory(stored);
    } catch (error) {
      console.error(
        "Erro ao ler histórico:",
        error
      );
      setWatchHistory([]);
    }
  }, []);

  // Verifica se a busca está ativa
  const isSearchMode = useMemo(() => {
    return Boolean(searchState.query && searchState.query.trim());
  }, [searchState.query]);

  // Lista de resultados da busca
  const searchItems = useMemo(() => {
    return Array.isArray(searchResponse?.data)
      ? searchResponse.data
      : [];
  }, [searchResponse]);

  // Lista sugerida para sidebar sem repetir "mais vistos"
  const sidebarHighlights = useMemo(() => {
    // Se houver populares reais e diferentes, usa eles
    if (
      Array.isArray(homeData.popularSidebar) &&
      homeData.popularSidebar.length > 0
    ) {
      return homeData.popularSidebar.slice(0, 5);
    }

    // Fallback usando recentes
    return homeData.recentAnimes.slice(0, 5);
  }, [homeData]);

  // Normaliza um card de atualizações recentes preservando dados do backend
  function normalizeLatestEpisodeCard(episodeCard) {
    // Se vier inválido, retorna estrutura padrão
    if (!episodeCard || typeof episodeCard !== "object") {
      return {
        id: "",
        title: "Anime",
        cover: "",
        slug: "",
        latestEpisodes: []
      };
    }

    // Resolve slug principal do anime
    const animeSlug = String(
      episodeCard?.detailsSlug ||
      episodeCard?.animeSlug ||
      episodeCard?.baseSlug ||
      episodeCard?.slug ||
      ""
    )
      .trim()
      .replace(/^\/+|\/+$/g, "");

    // Se o backend já enviou episódios, usa eles diretamente
    if (
      Array.isArray(episodeCard.latestEpisodes) &&
      episodeCard.latestEpisodes.length > 0
    ) {
      return {
        ...episodeCard,

        id:
          episodeCard?.id ||
          animeSlug ||
          episodeCard?.link ||
          "",

        title:
          episodeCard?.title ||
          episodeCard?.animeTitle ||
          "Anime",

        cover:
          episodeCard?.cover ||
          episodeCard?.image ||
          episodeCard?.thumb ||
          "",

        slug: animeSlug,

        // Mantém exatamente o que veio do backend
        latestEpisodes: episodeCard.latestEpisodes
      };
    }

    // Caso não tenha vindo episódio, cria fallback
    const episodeNumber =
      episodeCard?.episodeNumber ||
      episodeCard?.latestEpisodeNumber ||
      episodeCard?.number ||
      episodeCard?.episode ||
      episodeCard?.lastEpisode ||
      null;

    const fallbackEpisodes =
      episodeNumber !== null
        ? [
            {
              id: `${animeSlug}_ep_${episodeNumber}`,
              number: Number(episodeNumber),
              isLatest: true,
              label: "Episódio novo"
            }
          ]
        : [];

    return {
      ...episodeCard,

      id:
        episodeCard?.id ||
        animeSlug ||
        episodeCard?.link ||
        "",

      title:
        episodeCard?.title ||
        episodeCard?.animeTitle ||
        "Anime",

      cover:
        episodeCard?.cover ||
        episodeCard?.image ||
        episodeCard?.thumb ||
        "",

      slug: animeSlug,

      latestEpisodes: fallbackEpisodes
    };
  }

  // Lista de atualizações recentes já pronta para o MediaCard
  const normalizedLatestEpisodes = useMemo(() => {
    return (homeData.latestEpisodes || []).map((anime) => {
      const normalized = normalizeLatestEpisodeCard(anime);

      // Garante que sempre exista um episódio
      if (
        !Array.isArray(normalized.latestEpisodes) ||
        normalized.latestEpisodes.length === 0
      ) {
        const episodeNumber =
          anime?.episodeNumber ||
          anime?.latestEpisodeNumber ||
          anime?.number ||
          anime?.episode ||
          null;

        if (episodeNumber !== null) {
          normalized.latestEpisodes = [
            {
              id: `${normalized.slug}_ep_${episodeNumber}`,
              number: Number(episodeNumber),
              isLatest: true
            }
          ];
        } else {
          normalized.latestEpisodes = [];
        }
      }

      return normalized;
    });
  }, [homeData.latestEpisodes]);

  // Navega para a lista completa de animes
  function goToAnimeList() {
    window.location.href = "/animes";
  }

  // Navega para a lista completa com foco em animes atualizados
  function goToLatestEpisodes() {
    window.location.href = "/animes?page=1&type=updated";
  }

  // =========================
  // FORMATA TEMPO EM MM:SS
  // =========================
  function formatTime(seconds) {
    // Garante número válido
    if (!seconds || isNaN(seconds)) {
      return "00:00";
    }

    // Minutos
    const minutes =
      Math.floor(seconds / 60);

    // Segundos
    const remainingSeconds =
      Math.floor(seconds % 60);

    // Retorna no formato 00:00
    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(2, "0")
    );
  }

  return (
    <div className="app-container">
      <Header
        onSearchResultsChange={setSearchResponse}
        onSearchStateChange={setSearchState}
      />

      <main className="home-page">
        <section className="main-column">
          <section className="hero-box">
          <div className="media-switcher">
              <button
                type="button"
                className={`media-switch-button ${
                  activeSection === "anime" ? "active" : ""
                }`}
                onClick={() => setActiveSection("anime")}
              >
                <span className="switch-label">
                  Animes
                </span>
              </button>

              <button
                type="button"
                className={`media-switch-button media-switch-button-soon ${
                  activeSection === "manga" ? "active" : ""
                }`}
                onClick={() => setActiveSection("manga")}
              >
                <span className="switch-label">
                  Mangás
                </span>

                <span className="switch-sub-label">
                  Em breve
                </span>
              </button>

              <button
                type="button"
                className={`media-switch-button media-switch-button-soon ${
                  activeSection === "movies" ? "active" : ""
                }`}
                onClick={() => setActiveSection("movies")}
              >
                <span className="switch-label">
                  Filmes/Séries
                </span>

                <span className="switch-sub-label">
                  Em breve
                </span>
              </button>
            </div>
          </section>

          {activeSection === "anime" && (
            <>
              {loading && (
                <div className="home-loading">
                  <div className="anime-loader">
                    <div className="anime-loader-bar" />
                    <div className="anime-loader-glow" />
                  </div>

                  <p className="watch-loading-text">
                    Carregando animes...
                  </p>
                </div>
              )}

              {error && (
                <p className="status-message error-message">
                  {error}
                </p>
              )}

              {!loading && !error && isSearchMode && (
                <section className="content-section">
                  <div className="section-header search-results-header">
                    <div>
                      <h2 className="section-title">
                        Resultados da busca
                      </h2>

                      <p className="section-subtitle">
                        Termo: <strong>{searchState.query}</strong>
                      </p>
                    </div>

                    <button
                      className="section-action-button"
                      type="button"
                      onClick={() => {
                        setSearchResponse(null);
                        setSearchState({
                          loading: false,
                          error: "",
                          query: ""
                        });
                      }}
                    >
                      Limpar busca
                    </button>
                  </div>

                  {searchState.loading && (
                    <p className="status-message">
                      Buscando animes...
                    </p>
                  )}

                  {searchState.error && (
                    <p className="status-message error-message">
                      {searchState.error}
                    </p>
                  )}

                  {!searchState.loading &&
                    !searchState.error &&
                    searchItems.length === 0 && (
                      <p className="status-message">
                        Nenhum anime encontrado para essa busca.
                      </p>
                    )}

                  {!searchState.loading &&
                    !searchState.error &&
                    searchItems.length > 0 && (
                      <>
                        <div className="search-results-grid">
                          {searchItems.map((anime, index) => (
                            <MediaCard
                              key={anime.id || anime.link || index}
                              item={anime}
                              compact={true}
                              navigateTo={`/anime/${anime.slug}`}
                            />
                          ))}
                        </div>

                        <div className="search-meta-box">
                          <p className="search-meta-text">
                            Página {searchResponse?.page || 1} de{" "}
                            {searchResponse?.totalPages || 1}
                          </p>

                          <p className="search-meta-text">
                            Resultados nesta página:{" "}
                            {searchResponse?.total || searchItems.length}
                          </p>
                        </div>
                      </>
                    )}
                </section>
              )}

              {!loading && !error && !isSearchMode && (
                <>
                  {/* ========================= */}
                  {/* CONTINUE ASSISTINDO */}
                  {/* ========================= */}
                  {watchHistory.length > 0 && (
                    <section className="content-section">
                      <div className="section-header">
                      <h2 className="section-title">
                        Continue assistindo
                      </h2>

                      <button
                        className="section-action-button"
                        type="button"
                        onClick={() =>
                          navigate("/historico/anime")
                        }
                      >
                        Ver mais
                      </button>
                    </div>

                      <div className="continue-scroll">
                        {watchHistory.map((item, index) => {
                          const progress =
                            item.duration > 0
                              ? Math.floor(
                                  (item.currentTime / item.duration) * 100
                                )
                              : 0;

                          return (
                            <div
                              key={`${item.animeSlug}_${item.episodeNumber}_${index}`}
                              style={{ position: "relative" }}
                            >
                              <div
                                className="continue-card"
                                onClick={() => {
                                  navigate(
                                    item.watchUrl,
                                    {
                                      state: {
                                        animeTitle:
                                          item.animeTitle || "Anime",

                                        animeCover:
                                          item.animeCover || "/placeholder.jpg",

                                        animeRealSlug:
                                          item.animeRealSlug ||
                                          item.animeSlug ||
                                          "",

                                        episode: {
                                          number: item.episodeNumber,

                                          title:
                                            item.episodeTitle ||
                                            `Episódio ${item.episodeNumber}`,

                                          episodeSlug:
                                            item.episodeSlug
                                        }
                                      }
                                    }
                                  );
                                }}
                              >
                                <img
                                  src={
                                    item.animeCover ||
                                    "/placeholder.jpg"
                                  }
                                  alt={
                                    item.animeTitle ||
                                    "Anime"
                                  }
                                  onError={(event) => {
                                    event.currentTarget.onerror = null;
                                    event.currentTarget.src =
                                      "/placeholder.jpg";
                                  }}
                                />

                                <div className="continue-episode-badge">
                                  Ep {item.episodeNumber}
                                </div>

                                <div
                                  style={{
                                    position: "absolute",
                                    left: 0,
                                    right: 0,
                                    bottom: 4,
                                    padding: "10px 10px 12px",
                                    background:
                                      "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 100%)",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "4px"
                                  }}
                                >
                                  <div
                                    style={{
                                      fontSize: "13px",
                                      fontWeight: 700,
                                      color: "#ffffff",
                                      lineHeight: 1.3,
                                      display: "-webkit-box",
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: "vertical",
                                      overflow: "hidden"
                                    }}
                                  >
                                    {item.animeTitle || "Anime"}
                                  </div>

                                  <div
                                    style={{
                                      fontSize: "12px",
                                      color: "#cbd5e1",
                                      lineHeight: 1.2
                                    }}
                                  >
                                    {formatTime(item.currentTime)} / {formatTime(item.duration)}
                                  </div>
                                </div>

                                <div className="continue-progress">
                                  <div
                                    className="continue-progress-bar"
                                    style={{
                                      width: `${progress}%`
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  <section className="content-section">
                    <div className="section-header">
                      <h2 className="section-title">
                        Todos os animes
                      </h2>

                      <button
                        className="section-action-button"
                        type="button"
                        onClick={goToAnimeList}
                      >
                        Ver mais
                      </button>
                    </div>

                    <div className="featured-grid">
                      {homeData.mostViewed
                        .slice(0, 10)
                        .map((anime, index) => (
                          <MediaCard
                            key={anime.id || anime.link || index}
                            item={anime}
                            compact={true}
                            navigateTo={`/anime/${anime.slug}`}
                          />
                        ))}
                    </div>
                  </section>

                  <section className="content-section">
                    <div className="section-header">
                      <h2 className="section-title">
                        Atualizações recentes
                      </h2>

                      <button
                        className="section-action-button"
                        type="button"
                        onClick={goToLatestEpisodes}
                      >
                        Ver mais
                      </button>
                    </div>

                    <div className="episodes-grid">
                      {normalizedLatestEpisodes.length === 0 && (
                        <p className="status-message">
                          Nenhuma atualização encontrada no momento.
                        </p>
                      )}

                      {normalizedLatestEpisodes.map((animeCard, index) => (
  <MediaCard
    key={animeCard.id || animeCard.link || index}
    item={animeCard}
    latestEpisodes={animeCard.latestEpisodes}
    forceUpdatedCard={true}
    compact={true}
    navigateTo={`/anime/${animeCard.slug}`}
  />
))}
                    </div>
                  </section>
                </>
              )}
            </>
          )}

          {activeSection === "manga" && (
            <section className="content-section">
              <div className="section-header">
                <h2 className="section-title">
                  Mangás
                </h2>
              </div>

              <div className="soon-box">
                <h3 className="soon-title">
                  Módulo de mangás em breve
                </h3>

                <p className="soon-text">
                  A navegação de mangás será integrada nas próximas etapas do projeto.
                  Nesta fase, o foco principal do sistema é NexAnimes.
                </p>
              </div>
            </section>
          )}

          {activeSection === "movies" && (
            <section className="content-section">
              <div className="section-header">
                <h2 className="section-title">
                  Filmes/Séries
                </h2>
              </div>

              <div className="soon-box">
                <h3 className="soon-title">
                  Módulo de filmes e séries em breve
                </h3>

                <p className="soon-text">
                  A navegação de filmes e séries será integrada nas próximas etapas do projeto.
                  Nesta fase, o foco principal do sistema é NexAnimes.
                </p>
              </div>
            </section>
          )}
        </section>

        <aside className="sidebar-column">
          <section className="sidebar-box">
            <h3 className="sidebar-title">
              Destaques
            </h3>

            <div className="sidebar-list">
              {sidebarHighlights.map((anime, index) => (
                <article
                  key={anime.id || anime.link || index}
                  className="sidebar-item"
                >
                  <img
                    className="sidebar-thumb"
                    src={anime.cover}
                    alt={anime.title}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src =
                        "/placeholder.jpg";
                    }}
                  />

                  <div className="sidebar-item-content">
                    <h4 className="sidebar-item-title">
                      {anime.title}
                    </h4>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="sidebar-box">
            <h3 className="sidebar-title">
              Em breve
            </h3>

            <div className="future-placeholder-box">
              <p className="future-placeholder-text">
                Espaço reservado para calendário de lançamentos, agenda do dia ou novidades futuras.
              </p>
            </div>
          </section>
        </aside>
      </main>
    </div>
  );
}

export default Home;