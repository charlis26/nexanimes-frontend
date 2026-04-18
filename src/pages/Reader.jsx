import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { getPagesByChapterSlug } from "../services/api.js";

function Reader() {
  const { slug } = useParams();

  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPages() {
      try {
        setLoading(true);
        setError("");

        const response = await getPagesByChapterSlug(slug);

        console.log("RESPONSE READER:", response);
        console.log("PAGES:", response.data);

        setPages(response.data || []);
      } catch (err) {
        console.error(err);
        setError("Erro ao carregar as páginas do capítulo.");
      } finally {
        setLoading(false);
      }
    }

    fetchPages();
  }, [slug]);

  // Extrai número do capítulo
  function getChapterNumber() {
    const match = slug.match(/capitulo-(\d+)/i);

    return match ? parseInt(match[1], 10) : null;
  }

  // Monta slug anterior/próximo
  function replaceChapterNumber(newNumber) {
    return slug.replace(/capitulo-\d+/i, `capitulo-${newNumber}`);
  }

  const chapterNumber = getChapterNumber();

  const previousSlug =
    chapterNumber && chapterNumber > 1
      ? replaceChapterNumber(chapterNumber - 1)
      : null;

  const nextSlug =
    chapterNumber
      ? replaceChapterNumber(chapterNumber + 1)
      : null;

  if (loading) {
    return (
      <main className="reader-container">
        <p className="status-message">Carregando páginas...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="reader-container">
        <p className="status-message error-message">{error}</p>
      </main>
    );
  }

  if (pages.length === 0) {
    return (
      <main className="reader-container">
        <div className="reader-navigation">
          {previousSlug ? (
            <a href={`/leitor/${previousSlug}`} className="reader-button">
              ← Anterior
            </a>
          ) : (
            <span />
          )}

          {nextSlug ? (
            <a href={`/leitor/${nextSlug}`} className="reader-button">
              Próximo →
            </a>
          ) : (
            <span />
          )}
        </div>

        <p className="status-message">
          Nenhuma página foi encontrada para este capítulo.
        </p>

        <div className="reader-navigation">
          {previousSlug ? (
            <a href={`/leitor/${previousSlug}`} className="reader-button">
              ← Anterior
            </a>
          ) : (
            <span />
          )}

          {nextSlug ? (
            <a href={`/leitor/${nextSlug}`} className="reader-button">
              Próximo →
            </a>
          ) : (
            <span />
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="reader-container">
      <div className="reader-navigation">
        {previousSlug ? (
          <a href={`/leitor/${previousSlug}`} className="reader-button">
            ← Anterior
          </a>
        ) : (
          <span />
        )}

        {nextSlug ? (
          <a href={`/leitor/${nextSlug}`} className="reader-button">
            Próximo →
          </a>
        ) : (
          <span />
        )}
      </div>

      <div className="reader-pages">
        {pages.map((page, index) => (
          <img
            key={page.page || index}
            className="reader-image"
            src={page.image}
            alt={`Página ${page.page || index + 1}`}
          />
        ))}
      </div>

      <div className="reader-navigation">
        {previousSlug ? (
          <a href={`/leitor/${previousSlug}`} className="reader-button">
            ← Anterior
          </a>
        ) : (
          <span />
        )}

        {nextSlug ? (
          <a href={`/leitor/${nextSlug}`} className="reader-button">
            Próximo →
          </a>
        ) : (
          <span />
        )}
      </div>
    </main>
  );
}

export default Reader;