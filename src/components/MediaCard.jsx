// Importa hook de navegação do React Router
import { useNavigate } from "react-router-dom";

// Componente reutilizável de card de mídia
function MediaCard({
  // Objeto principal do card
  item,

  // Define se o card é compacto
  compact = false,

  // Rota interna opcional recebida do componente pai
  navigateTo = "",

  // Texto auxiliar opcional
  helperText = "",

  // Lista de episódios recentes exibidos dentro do card
  latestEpisodes = [],

  // Força o card no modo de atualização
  forceUpdatedCard = false
}) {
  // Hook de navegação interna
  const navigate = useNavigate();

  // Resolve episódios recentes vindos da prop ou de dentro do item
  const resolvedLatestEpisodes =
    Array.isArray(latestEpisodes) && latestEpisodes.length > 0
      ? latestEpisodes
      : Array.isArray(item?.latestEpisodes)
      ? item.latestEpisodes
      : [];

  // Verifica se o card representa atualização recente
  const isUpdatedAnimeCard =
    forceUpdatedCard || resolvedLatestEpisodes.length > 0;

  // Normaliza slug
  function normalizeSlug(rawSlug) {
    if (!rawSlug || typeof rawSlug !== "string") {
      return "";
    }

    return rawSlug.trim().replace(/^\/+|\/+$/g, "");
  }

  // Resolve slug correto da página do anime
  function getAnimeSlug() {
    return normalizeSlug(
      item?.detailsSlug ||
        item?.animeSlug ||
        item?.baseSlug ||
        item?.slug ||
        ""
    );
  }

  // Monta rota interna do anime
  function getAnimeRoute() {
    if (navigateTo) {
      return navigateTo;
    }

    const animeSlug = getAnimeSlug();

    if (animeSlug) {
      return `/anime/${animeSlug}`;
    }

    return "";
  }

  // Clique principal
  function handleCardClick() {
    const animeRoute = getAnimeRoute();

    if (animeRoute) {
      navigate(animeRoute);
      return;
    }

    if (item?.link) {
      window.location.href = item.link;
    }
  }

  // Imagem principal
  const coverImage =
    item?.cover ||
    item?.image ||
    item?.thumb ||
    "https://via.placeholder.com/300x420?text=Sem+Capa";

  // Episódio mais recente
  const latestEpisode =
    resolvedLatestEpisodes[0] || null;

  // Texto do chip
  const updatedLabel =
    latestEpisode?.label ||
    "Episódio novo";

  // =========================
  // CARD DE ATUALIZAÇÃO
  // =========================
  if (isUpdatedAnimeCard) {
    return (
      <article
        className="media-card media-card-updated"
        onClick={handleCardClick}
      >
        <div className="media-cover-wrapper media-cover-wrapper-updated">
          <img
            className="media-cover media-cover-updated"
            src={coverImage}
            alt={item?.title || "Anime"}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src =
                "https://via.placeholder.com/300x420?text=Sem+Capa";
            }}
          />

          <div className="updated-card-badge">
            Novo
          </div>

          <div className="updated-card-overlay">
            <div className="updated-card-title-wrapper">
              <h3 className="updated-card-title">
                {item?.title || "Título não disponível"}
              </h3>
            </div>

            <div className="updated-card-meta">
              <span className="updated-card-chip">
                {updatedLabel}
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // =========================
  // CARD PADRÃO
  // =========================
  return (
    <article
      className={`media-card ${
        compact ? "media-card-compact" : ""
      }`}
      onClick={handleCardClick}
    >
      <div className="media-cover-wrapper">
        <img
          className="media-cover"
          src={coverImage}
          alt={item?.title || "Anime"}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src =
              "https://via.placeholder.com/300x420?text=Sem+Capa";
          }}
        />
      </div>

      <div className="media-card-content">
        <div className="media-title-wrapper">
          <h3 className="media-title">
            {item?.title || "Título não disponível"}
          </h3>

          <span className="media-title-tooltip">
            {item?.title || "Título não disponível"}
          </span>
        </div>

        {!!helperText && (
          <p className="media-helper-text">
            {helperText}
          </p>
        )}
      </div>
    </article>
  );
}

export default MediaCard;