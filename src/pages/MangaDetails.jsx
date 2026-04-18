// Importa hooks do React
import { useEffect, useState } from "react";

// Importa hook para pegar parâmetros da URL
import { useParams } from "react-router-dom";

// Importa a função da API
import { getMangaDetailsBySlug } from "../services/api.js";

// Página de detalhes do mangá
function MangaDetails() {
  // Pega o slug da URL
  const { slug } = useParams();

  // Estado dos detalhes do mangá
  const [manga, setManga] = useState(null);

  // Estado de carregamento
  const [loading, setLoading] = useState(true);

  // Estado de erro
  const [error, setError] = useState("");

  // Executa quando a página carrega
  useEffect(() => {
    // Função assíncrona para buscar dados
    async function fetchMangaDetails() {
      try {
        // Ativa loading
        setLoading(true);

        // Limpa erro anterior
        setError("");

        // Busca os detalhes do mangá
        const response = await getMangaDetailsBySlug(slug);

        // Salva os dados
        setManga(response.data || null);
      } catch (err) {
        // Define erro
        setError(err.message || "Erro ao buscar os detalhes do mangá.");

        // Mostra erro no console
        console.error(err);
      } finally {
        // Finaliza loading
        setLoading(false);
      }
    }

    // Executa a função
    fetchMangaDetails();
  }, [slug]);

  // Tela de carregamento
  if (loading) {
    return (
      <main className="home-content">
        <p className="status-message">Carregando detalhes do mangá...</p>
      </main>
    );
  }

  // Tela de erro
  if (error) {
    return (
      <main className="home-content">
        <p className="status-message error-message">{error}</p>
      </main>
    );
  }

  // Se não encontrou o mangá
  if (!manga) {
    return (
      <main className="home-content">
        <p className="status-message">Mangá não encontrado.</p>
      </main>
    );
  }

  return (
    <main className="home-content">
      {/* Título do mangá */}
      <h1 className="home-title">{manga.title}</h1>

      {/* Card principal de detalhes */}
      <section className="manga-details-card">
        {/* Área da capa */}
        <div className="manga-details-cover-wrapper">
          <img
            className="manga-details-cover"
            src={manga.cover}
            alt={manga.title}
          />
        </div>

        {/* Área das informações */}
        <div className="manga-details-info">
          <p className="manga-details-text">
            <strong>Status:</strong> {manga.status || "Não informado"}
          </p>

          <p className="manga-details-text">
            <strong>Autor:</strong> {manga.author || "Não informado"}
          </p>

          <p className="manga-details-text">
            <strong>Artista:</strong> {manga.artist || "Não informado"}
          </p>

          <p className="manga-details-text">
            <strong>Ano:</strong> {manga.year || "Não informado"}
          </p>

          <p className="manga-details-text">
            <strong>Gêneros:</strong>{" "}
            {Array.isArray(manga.genres) && manga.genres.length > 0
              ? manga.genres.join(", ")
              : "Não informado"}
          </p>

          <div className="manga-synopsis-box">
            <h2 className="section-title">Sinopse</h2>

            <p className="manga-details-text">
              {manga.synopsis || "Sinopse não disponível."}
            </p>
          </div>
        </div>
      </section>

      {/* Últimos capítulos */}
      <section className="manga-section">
        <h2 className="section-title">Últimos capítulos</h2>

        <ul className="chapters-list">
          {(manga.latestChapters || []).map((chapter, index) => (
            <li
              key={chapter.slug || chapter.link || index}
              className="chapter-item"
            >
              <a
                className="chapter-link"
                href={chapter.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {chapter.title}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* Todos os capítulos */}
      <section className="manga-section">
        <h2 className="section-title">Todos os capítulos</h2>

        <ul className="chapters-list">
          {(manga.chapters || []).map((chapter, index) => (
            <li
              key={chapter.slug || chapter.link || index}
              className="chapter-item"
            >
              <a
                className="chapter-link"
                href={chapter.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {chapter.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

// Exporta o componente
export default MangaDetails;