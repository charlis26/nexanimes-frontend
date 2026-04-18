// Importa hooks do React
import { useEffect, useMemo, useState } from "react";

// Importa hooks do router
import { useNavigate, useParams } from "react-router-dom";

// Importa o Header padrão
import Header from "../components/Header.jsx";

// Página de histórico
function Historico() {
  // Hook de navegação
  const navigate = useNavigate();

  // Lê o tipo vindo da rota
  const { tipo } = useParams();

  // Estado dos itens do histórico
  const [historyItems, setHistoryItems] = useState([]);

  // Estado de loading
  const [loading, setLoading] = useState(true);

  // Resolve chave correta do histórico
  const historyKey = useMemo(() => {
    if (tipo === "manga") {
      return "watch_history_manga";
    }

    if (tipo === "movies") {
      return "watch_history_movies";
    }

    return "watch_history_anime";
  }, [tipo]);

  // Resolve título da página
  const pageTitle = useMemo(() => {
    if (tipo === "manga") {
      return "Histórico de mangás";
    }

    if (tipo === "movies") {
      return "Histórico de filmes e séries";
    }

    return "Histórico de assistidos";
  }, [tipo]);

  // Carrega histórico
  useEffect(() => {
    try {
      const saved =
        JSON.parse(localStorage.getItem(historyKey)) || [];

      setHistoryItems(saved);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
      setHistoryItems([]);
    } finally {
      setLoading(false);
    }
  }, [historyKey]);

  // Formata tempo em mm:ss
  function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) {
      return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(2, "0")
    );
  }

  // Abre item do histórico
  function handleOpenItem(item) {
    if (!item?.watchUrl) {
      return;
    }

    navigate(item.watchUrl, {
      state: {
        animeTitle: item.animeTitle || "Anime",
        animeCover: item.animeCover || "/placeholder.jpg",
        animeRealSlug: item.animeRealSlug || item.animeSlug || "",
        episode: {
          number: item.episodeNumber,
          title:
            item.episodeTitle ||
            `Episódio ${item.episodeNumber}`,
          episodeSlug: item.episodeSlug
        }
      }
    });
  }

  return (
    <div className="app-container">
      <Header />

      <main className="home-page">
        <section className="main-column">
          <section className="content-section">
            <div className="section-header">
              <h2 className="section-title">
                {pageTitle}
              </h2>
            </div>

            {loading && (
              <p className="status-message">
                Carregando histórico...
              </p>
            )}

            {!loading && historyItems.length === 0 && (
              <p className="status-message">
                Nenhum item encontrado no histórico.
              </p>
            )}

            {!loading && historyItems.length > 0 && (
              <div className="history-grid">
                {historyItems.map((item, index) => {
                  const progress =
                    item.duration > 0
                      ? Math.floor(
                          (item.currentTime / item.duration) * 100
                        )
                      : 0;

                  return (
                    <button
                      key={`${item.animeSlug}_${item.episodeNumber}_${index}`}
                      type="button"
                      className="history-card"
                      onClick={() => handleOpenItem(item)}
                    >
                      <div className="history-card-cover-wrapper">
                        <img
                          src={
                            item.animeCover ||
                            "/placeholder.jpg"
                          }
                          alt={item.animeTitle || "Anime"}
                          className="history-card-cover"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              "/placeholder.jpg";
                          }}
                        />

                        <div className="history-episode-badge">
                          Ep {item.episodeNumber}
                        </div>

                        <div className="history-card-overlay">
                          <div className="history-card-title">
                            {item.animeTitle || "Anime"}
                          </div>

                          <div className="history-card-time">
                            {formatTime(item.currentTime)} / {formatTime(item.duration)}
                          </div>
                        </div>

                        <div className="history-progress">
                          <div
                            className="history-progress-bar"
                            style={{
                              width: `${progress}%`
                            }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </section>
      </main>
    </div>
  );
}

export default Historico;