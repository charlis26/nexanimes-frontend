// Importa hooks do React
import { useEffect, useMemo, useState } from "react";

// Importa hooks de rota
import { useNavigate, useParams } from "react-router-dom";

// Importa o cabeçalho
import Header from "../components/Header.jsx";

// Importa funções da API
import {
  getAnimeDetailsBySlug,
  getAnimeEpisodesBySlug
} from "../services/api.js";

// Página de detalhes do anime
function AnimeDetails() {
  // Lê o slug vindo da URL
  const { slug } = useParams();

  // Hook de navegação
  const navigate = useNavigate();

  // Estado dos detalhes do anime
  const [animeDetails, setAnimeDetails] = useState(null);

  // Estado de todas as temporadas
  const [seasons, setSeasons] = useState({});

  // Temporada ativa
  const [activeSeason, setActiveSeason] = useState(1);

  // Estado de carregamento
  const [loading, setLoading] = useState(true);

  // Estado de erro geral
  const [error, setError] = useState("");

  // Estado de erro só de episódios
  const [episodesError, setEpisodesError] = useState("");

  // Controla expansão da sinopse
  const [isSynopsisExpanded, setIsSynopsisExpanded] =
    useState(false);

  // Extrai slug do episódio a partir do link
  function getEpisodeSlugFromLink(link, fallbackNumber = 1) {
    // Se não existir link válido, cria um fallback previsível
    if (!link || typeof link !== "string") {
      return `episodio-${fallbackNumber}`;
    }

    try {
      // Cria objeto URL com fallback local
      const url = new URL(link, window.location.origin);

      // Divide o caminho em partes
      const parts = url.pathname
        .split("/")
        .filter(Boolean);

      // Pega o último segmento da URL
      const lastPart =
        parts[parts.length - 1] || "";

      // Remove espaços laterais e retorna
      return lastPart.trim() || `episodio-${fallbackNumber}`;
    } catch {
      // Fallback caso a URL venha quebrada
      return `episodio-${fallbackNumber}`;
    }
  }

  useEffect(() => {
    // Busca detalhes do anime e episódios
    async function fetchAnimeData() {
      try {
        // Ativa loading
        setLoading(true);

                // Limpa erros anteriores
        setError("");
        setEpisodesError("");
        setIsSynopsisExpanded(false);

        // =========================
        // 1) BUSCA DETALHES
        // =========================
        const detailsResponse =
          await getAnimeDetailsBySlug(slug);

        // Extrai dados crus dos detalhes
        const raw = detailsResponse?.data || {};

        // Normaliza detalhes do anime
        setAnimeDetails({
          title:
            raw.title ||
            raw.name ||
            "Título não disponível",

          alternativeTitle:
            raw.alternativeTitle ||
            raw.altTitle ||
            "",

          cover:
            raw.cover ||
            raw.image ||
            raw.thumb ||
            "",

          score:
            raw.score ||
            raw.rating ||
            "—",

          year:
            raw.year ||
            raw.releaseYear ||
            "—",

          status:
            raw.status ||
            "—",

          totalEpisodes:
            raw.totalEpisodes ||
            raw.episodes ||
            "—",

          audio:
            raw.audio ||
            raw.language ||
            "—",

          studio:
            raw.studio ||
            raw.studios ||
            "—",

          genres:
            raw.genres ||
            [],

          synopsis:
            raw.synopsis ||
            raw.description ||
            "Sinopse não disponível."
        });

        // =========================
        // 2) BUSCA EPISÓDIOS
        // =========================
        try {
          // Busca episódios separadamente
          const episodesResponse =
            await getAnimeEpisodesBySlug(slug);

          // Lista de episódios recebida da API
          const episodes = Array.isArray(episodesResponse?.data)
            ? episodesResponse.data
            : [];

          // Objeto agrupado por temporada
          const grouped = {};

          // Agrupa episódios por temporada
          episodes.forEach((ep) => {
            // Garante número da temporada
            const seasonNumber =
              Number(ep.season) || 1;

            // Cria grupo se ainda não existir
            if (!grouped[seasonNumber]) {
              grouped[seasonNumber] = [];
            }

            // Enriquece episódio com episodeSlug
            grouped[seasonNumber].push({
              ...ep,
              episodeSlug: getEpisodeSlugFromLink(
                ep.link,
                ep.number
              )
            });
          });

          // Ordena episódios dentro de cada temporada
          Object.keys(grouped).forEach((seasonKey) => {
            grouped[seasonKey].sort((a, b) => {
              // Garante comparação numérica
              const aNumber = Number(a.number) || 0;
              const bNumber = Number(b.number) || 0;

              // Ordena crescente
              return aNumber - bNumber;
            });
          });

          // Salva temporadas agrupadas
          setSeasons(grouped);

          // Define primeira temporada de forma segura
          const firstSeason =
            Object.keys(grouped)
              .map(Number)
              .sort((a, b) => a - b)[0] || 1;

          // Define temporada inicial
          setActiveSeason(firstSeason);
        } catch (episodesErr) {
          // Não derruba a página se episódios falharem
          setSeasons({});
          setActiveSeason(1);
          setEpisodesError(
            "Os episódios não estão disponíveis no momento."
          );

          // Log técnico
          console.error(episodesErr);
        }
      } catch (err) {
        // Se detalhes falharem, aí sim a página quebra
        setError(
          "Não foi possível carregar os dados do anime."
        );

        // Log de erro
        console.error(err);
      } finally {
        // Finaliza loading
        setLoading(false);
      }
    }

    // Executa busca
    fetchAnimeData();
  }, [slug]);

  // Define imagem de capa com fallback
  const coverImage = useMemo(() => {
    return (
      animeDetails?.cover ||
      "https://via.placeholder.com/300x420?text=Sem+Capa"
    );
  }, [animeDetails]);

  // Lista de temporadas ordenada
  const seasonList = useMemo(() => {
    return Object.keys(seasons)
      .map(Number)
      .sort((a, b) => a - b);
  }, [seasons]);

  // Episódios da temporada ativa
  const activeEpisodes =
    seasons[String(activeSeason)] || [];

  return (
    <div className="app-container">
      <Header />

      <main className="anime-details-page">
        <section className="anime-details-main">
          

          {loading && (
            <div className="home-loading">
              <div className="anime-loader">
                <div className="anime-loader-bar" />
                <div className="anime-loader-glow" />
              </div>

              <p className="watch-loading-text">
                Carregando detalhes do anime...
              </p>
            </div>
          )}

          {error && (
            <p className="status-message error-message">
              {error}
            </p>
          )}

          {!loading && !error && animeDetails && (
            <>
            <section className="anime-hero-card">
  <div className="anime-hero-visual">
    <div className="anime-hero-backdrop">
      <img
        className="anime-hero-backdrop-image"
        src={coverImage}
        alt={animeDetails.title}
      />

      <div className="anime-hero-backdrop-overlay" />

      <div className="anime-hero-backdrop-content">
        <div className="anime-cover-column anime-hero-poster-box">
          <img
            className="anime-details-cover"
            src={coverImage}
            alt={animeDetails.title}
          />
        </div>

        <div className="anime-info-column">
          <h1 className="anime-details-title">
            {animeDetails.title}
          </h1>

          {!!animeDetails.alternativeTitle && (
            <p className="anime-details-alt-title">
              {animeDetails.alternativeTitle}
            </p>
          )}

          <div className="anime-hero-primary-meta">
            <span className="anime-hero-primary-chip">
              {animeDetails.year}
            </span>

            <span className="anime-hero-primary-chip">
              {animeDetails.status}
            </span>

            <span className="anime-hero-primary-chip">
              ⭐ {animeDetails.score}
            </span>

            <span className="anime-hero-primary-chip">
              {animeDetails.totalEpisodes} eps
            </span>
          </div>

          {/*Array.isArray(animeDetails.genres) &&
            animeDetails.genres.length > 0 && (
              <div className="anime-genres-list">
                {animeDetails.genres.map((genre, index) => (
                  <span
                    key={`${genre}-${index}`}
                    className="anime-genre-chip"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )*/}
        </div>
      </div>
    </div>
  </div>
</section>

               <section className="anime-info-column anime-info-column-details">
                <div className="anime-synopsis-box anime-synopsis-box-fade">
                  <p
                    className={`anime-synopsis-text ${
                      isSynopsisExpanded
                        ? "expanded"
                        : "collapsed"
                    }`}
                  >
                    {animeDetails.synopsis}
                  </p>

                  {animeDetails.synopsis &&
                    animeDetails.synopsis.length > 140 && (
                      <button
                        type="button"
                        className="anime-synopsis-toggle"
                        onClick={() =>
                          setIsSynopsisExpanded(
                            (prev) => !prev
                          )
                        }
                      >
                        {isSynopsisExpanded
                          ? "Ver menos"
                          : "Ver mais"}
                      </button>
                    )}
                </div>
              </section>

              {episodesError && (
                <p className="status-message">
                  {episodesError}
                </p>
              )}

              {!episodesError && seasonList.length > 1 && (
                <section className="season-selector">
                  {seasonList.map((season) => (
                    <button
                      key={season}
                      type="button"
                      className={`season-button ${
                        activeSeason === season
                          ? "active"
                          : ""
                      }`}
                      onClick={() =>
                        setActiveSeason(season)
                      }
                    >
                      Temporada {season}
                    </button>
                  ))}
                </section>
              )}

              {!episodesError && (
                <section className="anime-episodes-section">
                  <div className="section-header">
                    <h2 className="section-title">
                      Episódios
                    </h2>
                  </div>

                  <div className="episodes-list">
                    {activeEpisodes.length === 0 && (
                      <p className="status-message">
                        Nenhum episódio encontrado nesta temporada.
                      </p>
                    )}

                    {activeEpisodes.map((episode, index) => (
                      <article
                        key={
                          episode.id ||
                          episode.link ||
                          `${activeSeason}-${index}`
                        }
                        className="episode-item-card"
                      >
                        <div className="episode-item-left">
                          <span className="episode-number-badge">
                            Ep {episode.number}
                          </span>

                          <div className="episode-item-texts">
                            <h3 className="episode-item-title">
                              {episode.title ||
                                `Episódio ${episode.number}`}
                            </h3>

                            <p className="episode-item-subtitle">
                              Assistir episódio no player da API virá na próxima etapa.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="episode-watch-button"
                          onClick={() =>
                            navigate(
                              `/watch/${slug}/${episode.episodeSlug}`,
                              {
                                state: {
                                  animeTitle:
                                    animeDetails.title,
                                  animeCover:
                                    coverImage,
                                  episode
                                }
                              }
                            )
                          }
                        >
                          Assistir
                        </button>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default AnimeDetails;