// Importa hooks do React
import {
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

// Importa hooks do router
import {
  useLocation,
  useNavigate,
  useParams
} from "react-router-dom";

// Importa o cabeçalho
import Header from "../components/Header.jsx";

// Importa funções da API
import {
  getAnimeEpisodesBySlug,
  getAnimeEpisodePlayer,
  getAnimeHome
} from "../services/api.js";

// URL base da API de anime
const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:10000/api")
    .replace(/\/+$/, "") + "/animes";

// Chave do histórico local
const WATCH_HISTORY_KEY = "watch_history_anime";

// Página de assistir episódio
function Watch() {
  // Lê parâmetros da rota
  const { slug, episode } = useParams();

  // Hook de navegação
  const navigate = useNavigate();

  // Lê state enviado na navegação
  const location = useLocation();

  // Ref do player de vídeo
  const videoRef = useRef(null);

  const activeEpisodeRef = useRef(null);

    // Ref da caixa visual do player
  const playerShellRef = useRef(null);

  // Altura sincronizada da lista lateral no desktop
  const [desktopEpisodeListHeight, setDesktopEpisodeListHeight] =
    useState(0);

  // Estado de loading geral
  const [loading, setLoading] = useState(true);

  // Estado de erro
  const [error, setError] = useState("");

  // Estado da lista de episódios
  const [episodes, setEpisodes] = useState([]);

  // Estado do episódio atual
  const [currentEpisode, setCurrentEpisode] =
    useState(location.state?.episode || null);

  // Estado do título do anime
  const [animeTitle, setAnimeTitle] = useState(
    location.state?.animeTitle || "Anime"
  );

  // Estado da capa do anime
  const [animeCover, setAnimeCover] = useState(
  location.state?.animeCover ||
    "/placeholder.jpg"
);

  // Estado do slug real do anime
  const [animeRealSlug, setAnimeRealSlug] =
    useState(
      location.state?.animeRealSlug ||
        location.state?.animeDetailsSlug ||
        location.state?.detailsSlug ||
        slug
    );

  // Estado da URL real do anime
  const [animeRealUrl, setAnimeRealUrl] =
    useState("");

  // Estado de loading do player
  const [playerLoading, setPlayerLoading] =
    useState(true);

  // Controla aviso de som automático
  const [showSoundHint, setShowSoundHint] =
  useState(false);

  // Estado da URL final do vídeo interno
  const [playerUrl, setPlayerUrl] = useState("");

  // Estado dos destaques laterais
  const [highlights, setHighlights] = useState([]);

  // Extrai slug do episódio a partir do link
  function getEpisodeSlugFromLink(
    link,
    fallbackNumber = 1
  ) {
    // Se não existir link válido, retorna fallback
    if (!link || typeof link !== "string") {
      return `episodio-${fallbackNumber}`;
    }

    try {
      // Cria objeto URL
      const url = new URL(
        link,
        window.location.origin
      );

      // Divide o caminho em partes válidas
      const parts = url.pathname
        .split("/")
        .filter(Boolean);

      // Pega última parte
      const lastPart =
        parts[parts.length - 1] || "";

      // Retorna slug final
      return (
        lastPart.trim() ||
        `episodio-${fallbackNumber}`
      );
    } catch {
      // Retorna fallback
      return `episodio-${fallbackNumber}`;
    }
  }

  // Resolve slug seguro do anime real
  function normalizeAnimeSlug(rawSlug = "") {
    return String(rawSlug || "")
      .trim()
      .replace(/^\/+|\/+$/g, "");
  }

  // Lê histórico salvo no navegador
  function getWatchHistory() {
    try {
      return (
        JSON.parse(
          localStorage.getItem(WATCH_HISTORY_KEY)
        ) || []
      );
    } catch {
      return [];
    }
  }

  // Salva histórico no navegador
  function setWatchHistory(items) {
    try {
      localStorage.setItem(
        WATCH_HISTORY_KEY,
        JSON.stringify(items)
      );
    } catch (saveError) {
      console.error(
        "Erro ao salvar histórico:",
        saveError
      );
    }
  }



// =========================
// CAPTURA THUMB SEGURA
// =========================

function captureVideoThumbnail(videoElement) {

  try {

    // Se não houver vídeo, cancela
    if (!videoElement) {
      return null;
    }

    // Se ainda não houver frame carregado, cancela
    if (
      videoElement.readyState < 2 ||
      videoElement.videoWidth === 0 ||
      videoElement.videoHeight === 0
    ) {
      return null;
    }

    // Define tamanho menor para não pesar
    const targetWidth = 320;

    // Calcula altura proporcional
    const aspectRatio =
      videoElement.videoWidth /
      videoElement.videoHeight;

    const targetHeight = Math.round(
      targetWidth / aspectRatio
    );

    // Cria canvas temporário
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    // Obtém contexto
    const ctx = canvas.getContext("2d");

    // Se não houver contexto, cancela
    if (!ctx) {
      return null;
    }

    // Desenha o frame atual
    ctx.drawImage(
      videoElement,
      0,
      0,
      targetWidth,
      targetHeight
    );

    // Converte para base64
    return canvas.toDataURL(
      "image/jpeg",
      0.6
    );

  } catch (error) {

    // Se o navegador bloquear por CORS/canvas tainted, retorna null
    console.warn(
      "Thumbnail bloqueada por CORS — usando fallback"
    );

    return null;

  }

}

// =========================
// CAPTURA THUMB DO VÍDEO ATUAL
// =========================

function captureVideoThumbnail(videoElement) {

  try {

    // Se vídeo não existir, cancela
    if (!videoElement) {
      return null;
    }

    // Se ainda não carregou frame, cancela
    if (
      videoElement.readyState < 2 ||
      videoElement.videoWidth === 0 ||
      videoElement.videoHeight === 0
    ) {
      return null;
    }

    // Cria canvas temporário
    const canvas = document.createElement("canvas");

    // Define tamanho proporcional
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    // Obtém contexto
    const ctx = canvas.getContext("2d");

    // Desenha frame atual
    ctx.drawImage(
      videoElement,
      0,
      0,
      canvas.width,
      canvas.height
    );

    // Converte para imagem base64
    const dataUrl =
      canvas.toDataURL(
        "image/jpeg",
        0.7
      );

    return dataUrl;

  } catch (error) {

    console.warn(
      "Falha ao capturar thumbnail:",
      error
    );

    return null;

  }

}



// =========================
// SALVA OU ATUALIZA HISTÓRICO (SÓ CAPA)
// =========================

function saveHistoryItem(videoElement) {

  // Se não houver episódio atual, cancela
  if (!currentEpisode?.number) {
    return;
  }

  // Se não houver vídeo, cancela
  if (!videoElement) {
    return;
  }

  // Tempo atual
  const currentTime = Math.floor(
    videoElement.currentTime || 0
  );

  // Duração total
  const duration = Math.floor(
    videoElement.duration || 0
  );

  // Evita salvar se o vídeo ainda não começou
  if (currentTime < 1) {
    return;
  }

  // Usa somente a capa do anime
  const safeAnimeCover =
    animeCover || "/placeholder.jpg";

  // Monta item final do histórico
  const newItem = {
    animeSlug: slug,
    animeRealSlug:
      normalizeAnimeSlug(animeRealSlug || slug),
    animeTitle,
    animeCover: safeAnimeCover,
    episodeNumber: currentEpisode.number,
    episodeTitle:
      currentEpisode.title ||
      `Episódio ${currentEpisode.number}`,
    episodeSlug:
      currentEpisode.episodeSlug ||
      getEpisodeSlugFromLink(
        currentEpisode.link,
        currentEpisode.number
      ),
    watchUrl:
      `/watch/${slug}/${
        currentEpisode.episodeSlug ||
        getEpisodeSlugFromLink(
          currentEpisode.link,
          currentEpisode.number
        )
      }`,
    currentTime,
    duration,
    updatedAt: Date.now()
  };

  // Lê histórico atual
  const existing = getWatchHistory();

  // Remove qualquer item do mesmo anime
// Assim evitamos duplicar quando muda de episódio
const filtered = existing.filter(
  (item) =>
    item.animeRealSlug !== newItem.animeRealSlug
);

  // Salva no topo e limita a 20 itens
  setWatchHistory(
    [newItem, ...filtered].slice(0, 20)
  );

}

  // Busca lista de episódios
  useEffect(() => {
    async function fetchEpisodes() {
      try {
        // Ativa loading
        setLoading(true);

        // Limpa erro
        setError("");

        // Busca episódios do anime
        const response =
          await getAnimeEpisodesBySlug(slug);

        // Lê lista bruta
        const rawEpisodes =
          response?.data || [];

        // Normaliza episódios
        const normalizedEpisodes =
          rawEpisodes.map((ep) => ({
            ...ep,
            episodeSlug:
              getEpisodeSlugFromLink(
                ep.link,
                ep.number
              ),
            thumb:
              ep?.thumb ||
              ep?.cover ||
              ep?.image ||
              animeCover
          }));

        // Salva episódios
        setEpisodes(normalizedEpisodes);

        // Encontra episódio atual pela URL
        const foundEpisode =
          normalizedEpisodes.find(
            (ep) =>
              ep.episodeSlug === episode
          ) || null;

        // Se encontrou, salva
        if (foundEpisode) {
          setCurrentEpisode(foundEpisode);
        }

        // Se não houver título vindo da navegação, cria fallback
        if (!location.state?.animeTitle) {
          setAnimeTitle(
            slug
              .replace(
                /-todos-os-episodios$/i,
                ""
              )
              .split("-")
              .map(
                (part) =>
                  part.charAt(0).toUpperCase() +
                  part.slice(1)
              )
              .join(" ")
          );
        }
      } catch (err) {
        // Define erro amigável
        setError(
          "Não foi possível carregar os episódios."
        );

        console.error(err);
      } finally {
        // Finaliza loading
        setLoading(false);
      }
    }

    fetchEpisodes();
  }, [slug, episode, location.state, animeCover]);

  // Busca player do episódio atual
  useEffect(() => {
    async function fetchPlayer() {
      // Se não houver episódio, limpa player
      if (!currentEpisode?.number) {
        setPlayerUrl("");
        return;
      }

      try {
        // Ativa loading do player
        setPlayerLoading(true);

        // Limpa player anterior
        setPlayerUrl("");

        // Busca dados do player
        const response =
          await getAnimeEpisodePlayer(
            slug,
            currentEpisode.number
          );

        // Extrai lista de players
        const players =
          response?.data?.players || [];

        // Extrai slug real do anime
        const backendAnimeRealSlug =
          normalizeAnimeSlug(
            response?.data?.animeSlugReal ||
              location.state?.animeRealSlug ||
              location.state?.animeDetailsSlug ||
              location.state?.detailsSlug ||
              slug
          );

        // Extrai URL real do anime
        const backendAnimeRealUrl =
          response?.data?.animeUrlReal ||
          "";

        // Atualiza slug real
        setAnimeRealSlug(backendAnimeRealSlug);

        // Atualiza URL real
        setAnimeRealUrl(backendAnimeRealUrl);

        // Se não houver players, deixa vazio
        if (!players.length) {
          setPlayerUrl("");
          return;
        }

        // Monta rota interna limpa do stream
        const internalStreamUrl =
          `${API_BASE_URL}/${slug}/episode/${currentEpisode.number}/stream`;

        // Salva URL final
        setPlayerUrl(internalStreamUrl);
      } catch (err) {
        // Define erro amigável
        setError(
          "Não foi possível carregar o vídeo do episódio."
        );

        console.error(err);
      } finally {
        // Finaliza loading visual
        setPlayerLoading(false);
      }
    }

    fetchPlayer();
  }, [slug, currentEpisode?.number, location.state]);

  // Restaura o último tempo assistido e tenta autoplay
  useEffect(() => {
    // Se não houver player ou episódio atual, sai
    if (!playerUrl || !currentEpisode?.number) {
      return;
    }

    const video = videoRef.current;

    // Se vídeo ainda não existe, sai
    if (!video) {
      return;
    }

    // Busca histórico atual
    const historyItems = getWatchHistory();

    // Encontra item do episódio atual
    const savedItem =
      historyItems.find(
        (item) =>
          item.animeSlug === slug &&
          Number(item.episodeNumber) ===
            Number(currentEpisode.number)
      ) || null;

    // Quando metadata carregar, restaura tempo
    function handleLoadedMetadata() {
      // Só restaura se o tempo salvo for válido
      if (
        savedItem &&
        Number(savedItem.currentTime) > 0 &&
        Number(savedItem.currentTime) <
          Number(video.duration || 0) - 5
      ) {
        video.currentTime =
          Number(savedItem.currentTime);
      }

      // Tenta autoplay seguro
      const playPromise = video.play();

      if (
        playPromise &&
        typeof playPromise.catch === "function"
      ) {
        playPromise.catch(() => {
          // Navegador pode bloquear autoplay
        });
      }
    }

    // Escuta metadata do vídeo
    video.addEventListener(
      "loadedmetadata",
      handleLoadedMetadata
    );

    // Mostra aviso de som
    setShowSoundHint(true);

    const soundHintTimeout = setTimeout(() => {
      setShowSoundHint(false);
    }, 6000);

    return () => {
      video.removeEventListener(
        "loadedmetadata",
        handleLoadedMetadata
      );

      clearTimeout(soundHintTimeout);
    };

    return () => {
      video.removeEventListener(
        "loadedmetadata",
        handleLoadedMetadata
      );
    };
  }, [playerUrl, currentEpisode, slug]);

  // Salva progresso periodicamente
  useEffect(() => {
    // Se não houver player pronto, sai
    if (!playerUrl || !currentEpisode?.number) {
      return;
    }

    const video = videoRef.current;

    // Se vídeo não existir ainda, sai
    if (!video) {
      return;
    }

    // Salva progresso atual
    function persistProgress() {
      saveHistoryItem(video);
    }

    // Intervalo para salvar de tempos em tempos
    const intervalId = setInterval(
      persistProgress,
      5000
    );

    // Eventos extras para não perder progresso
    video.addEventListener("pause", persistProgress);
    video.addEventListener("ended", persistProgress);
    window.addEventListener(
      "beforeunload",
      persistProgress
    );

    return () => {
      clearInterval(intervalId);
      video.removeEventListener(
        "pause",
        persistProgress
      );
      video.removeEventListener(
        "ended",
        persistProgress
      );
      window.removeEventListener(
        "beforeunload",
        persistProgress
      );
    };
  }, [
    playerUrl,
    currentEpisode,
    slug,
    animeTitle,
    animeCover,
    animeRealSlug
  ]);

  // Busca destaques para a lateral
  useEffect(() => {
    async function fetchHighlights() {
      try {
        const response = await getAnimeHome();

        const mostViewed =
          response?.data?.mostViewed || [];

        const recentAnimes =
          response?.data?.recentAnimes || [];

        // Junta destaques sem repetir o próprio anime atual
        const mergedHighlights = [
          ...mostViewed,
          ...recentAnimes
        ];

        const seen = new Set();
        const normalizedCurrentSlug =
          normalizeAnimeSlug(animeRealSlug || slug);

        const filtered = mergedHighlights.filter(
          (anime) => {
            const animeSlug =
              normalizeAnimeSlug(
                anime?.slug ||
                  anime?.animeSlug ||
                  anime?.baseSlug ||
                  anime?.detailsSlug ||
                  ""
              );

            if (!animeSlug) {
              return false;
            }

            if (animeSlug === normalizedCurrentSlug) {
              return false;
            }

            if (seen.has(animeSlug)) {
              return false;
            }

            seen.add(animeSlug);
            return true;
          }
        );

        setHighlights(filtered.slice(0, 6));
      } catch (err) {
        setHighlights([]);
      }
    }

    fetchHighlights();
  }, [animeRealSlug, slug]);

    // Sincroniza a altura da caixa de episódios com a altura real do player no desktop
  useEffect(() => {
    function syncDesktopEpisodeListHeight() {
      // No mobile/tablet não força altura fixa
      if (window.innerWidth < 1024) {
        setDesktopEpisodeListHeight(0);
        return;
      }

      const shell = playerShellRef.current;

      if (!shell) {
        return;
      }

      const measuredHeight =
        Math.floor(shell.getBoundingClientRect().height) || 0;

      if (measuredHeight > 0) {
        setDesktopEpisodeListHeight(measuredHeight);
      }
    }

    // Mede após render
    const animationId =
      window.requestAnimationFrame(syncDesktopEpisodeListHeight);

    // Observa mudanças de tamanho do player
    const shell = playerShellRef.current;
    let resizeObserver = null;

    if (shell && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        syncDesktopEpisodeListHeight();
      });

      resizeObserver.observe(shell);
    }

    // Recalcula em resize da janela
    window.addEventListener(
      "resize",
      syncDesktopEpisodeListHeight
    );

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener(
        "resize",
        syncDesktopEpisodeListHeight
      );

      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [playerUrl, currentEpisode?.number, episodes.length]);

  // Descobre índice do episódio atual
  const currentEpisodeIndex = useMemo(() => {
    return episodes.findIndex(
      (ep) =>
        ep.episodeSlug ===
        currentEpisode?.episodeSlug
    );
  }, [episodes, currentEpisode]);

  // Define episódio anterior
  const previousEpisode = useMemo(() => {
    if (currentEpisodeIndex <= 0) {
      return null;
    }

    return (
      episodes[currentEpisodeIndex - 1] ||
      null
    );
  }, [episodes, currentEpisodeIndex]);


  useEffect(() => {
  if (!activeEpisodeRef.current) {
    return;
  }

  activeEpisodeRef.current.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}, [currentEpisode]);

  // Define próximo episódio
  const nextEpisode = useMemo(() => {
    if (
      currentEpisodeIndex < 0 ||
      currentEpisodeIndex >=
        episodes.length - 1
    ) {
      return null;
    }

    return (
      episodes[currentEpisodeIndex + 1] ||
      null
    );
  }, [episodes, currentEpisodeIndex]);

  // Navega para episódio selecionado
  function goToEpisode(targetEpisode) {

  // Salva progresso antes de sair
  const currentVideo =
    videoRef.current;

  if (currentVideo) {
    saveHistoryItem(
      currentVideo
    );
  }

  // Se não existir episódio, cancela
  if (!targetEpisode) {
    return;
  }

  // Ativa loading
  setPlayerLoading(true);

  // Limpa erro
  setError("");

  // Atualiza estado
  setCurrentEpisode(
    targetEpisode
  );

  // Navega mantendo contexto
  navigate(
    `/watch/${slug}/${targetEpisode.episodeSlug}`,
    {
      state: {
        animeTitle,
        animeCover,
        animeRealSlug,
        episode: targetEpisode
      }
    }
  );

}

  // Abre a página real do anime
  function goToRealAnimePage() {

  // Salva progresso antes de sair
  const currentVideo =
    videoRef.current;

  if (currentVideo) {
    saveHistoryItem(
      currentVideo
    );
  }

  const safeAnimeRealSlug =
    normalizeAnimeSlug(
      animeRealSlug || slug
    );

  if (safeAnimeRealSlug) {
    navigate(
      `/anime/${safeAnimeRealSlug}`
    );
    return;
  }

  if (animeRealUrl) {
    window.location.href =
      animeRealUrl;
  }

}

  return (
    <div className="app-container">
      <Header />

      <main className="watch-page">
        {loading && (
          <div className="home-loading">
            <div className="anime-loader">
              <div className="anime-loader-bar" />
              <div className="anime-loader-glow" />
            </div>

            <p className="status-message">
              Carregando episódio.
            </p>
          </div>
        )}

        {error && (
          <p className="status-message error-message">
            {error}
          </p>
        )}

        {!loading &&
          !error &&
          currentEpisode && (
            <div className="watch-layout">
              <section className="watch-player-column">
                <div className="watch-header-box">
                  <p className="watch-anime-name">
                    {animeTitle}
                  </p>

                  <h1 className="watch-episode-title">
                    {currentEpisode.title ||
                      `Episódio ${currentEpisode.number}`}
                  </h1>
                </div>

                <div
                   ref={playerShellRef}
                      className="watch-player-shell"
                      >
                  {playerLoading && (
                    <div className="watch-player-loading">
                      <div className="anime-loader">
                        <div className="anime-loader-bar" />
                        <div className="anime-loader-glow" />
                      </div>

                      <p className="status-message">
                        Preparando episódio.
                      </p>
                    </div>
                  )}

                  {!playerLoading && playerUrl ? (
                    <>
                      <video
                        ref={videoRef}
                        key={`${slug}-${currentEpisode.number}`}
                        className="watch-player-frame"
                        controls
                        preload="auto"
                        playsInline
                        autoPlay
                        muted
                        onClick={() => setShowSoundHint(false)}
                      >
                        <source
                          src={playerUrl}
                          type="video/mp4"
                        />

                        Seu navegador não suporta vídeo.
                      </video>

                      {showSoundHint && (
                        <div className="watch-sound-hint">
                           Toque no 🔊 para ativar som!
                        </div>
                      )}
                    </>
                  ) : null}

                  {!playerLoading &&
                    !playerUrl && (
                      <div className="watch-player-loading">
                        <p className="status-message error-message">
                          Não foi possível carregar o vídeo.
                        </p>
                      </div>
                    )}
                </div>

                <div className="watch-actions">
                  <button
                    type="button"
                    className="section-action-button"
                    disabled={!previousEpisode}
                    onClick={() =>
                      goToEpisode(
                        previousEpisode
                      )
                    }
                  >
                    Episódio anterior
                  </button>

                  <button
                    type="button"
                    className="section-action-button"
                    onClick={goToRealAnimePage}
                  >
                    Ver anime
                  </button>

                  <button
                    type="button"
                    className="section-action-button"
                    disabled={!nextEpisode}
                    onClick={() =>
                      goToEpisode(nextEpisode)
                    }
                  >
                    Próximo episódio
                  </button>
                </div>
              </section>

                            <aside className="watch-sidebar">
                <section
                  className="watch-episodes-scroll-card"
                  style={
                    desktopEpisodeListHeight > 0
                      ? {
                          height: `${desktopEpisodeListHeight}px`
                        }
                      : undefined
                  }
                >
                  <div className="watch-sidebar-header">
                    <h2 className="watch-sidebar-title">
                      Lista de episódios
                    </h2>

                  </div>

                  <div className="watch-episodes-scroll-list">
                    {episodes.map((ep, index) => {
                      const isActive =
                        ep.episodeSlug ===
                        currentEpisode?.episodeSlug;

                      return (
                        <button
                        ref={
                          isActive
                            ? activeEpisodeRef
                            : null
                        }
                        key={
                          ep?.id ||
                          ep?.link ||
                          ep?.episodeSlug ||
                          `${ep?.number}-${index}`
                        }
                        type="button"
                        className={`watch-episode-item ${
                          isActive
                            ? "watch-episode-item-active"
                            : ""
                        }`}
                        onClick={() => goToEpisode(ep)}
                      >
                        <span className="watch-episode-badge">
                          Ep {ep.number}
                        </span>

                        <span className="watch-episode-watch-badge">
                          Assistir
                        </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                
              </aside>
            </div>
          )}
      </main>
    </div>
  );
}

export default Watch;