// Importa hooks do React
import { useEffect, useState } from "react";

// Importa o serviço da API
import api from "../services/api";


// Componente da página de capítulos
function Chapters({ mangaLink }) {

  // Estado da lista de capítulos
  const [chapters, setChapters] =
    useState([]);

  // Estado de loading
  const [loading, setLoading] =
    useState(true);

  // Estado de erro
  const [error, setError] =
    useState(null);


  // Executa quando o componente carrega
  useEffect(() => {

    // Função assíncrona
    const fetchChapters = async () => {

      try {

        // Chama a API
        const response =
          await api.get(
            `/chapters?url=${encodeURIComponent(mangaLink)}`
          );

        // Salva capítulos
        setChapters(
          response.data.data
        );

      }

      catch (err) {

        // Define erro
        setError(
          "Erro ao carregar capítulos"
        );

      }

      finally {

        // Finaliza loading
        setLoading(false);

      }

    };

    // Executa função
    fetchChapters();

  }, [mangaLink]);


  // Se estiver carregando
  if (loading) {

    return (
      <p className="status-message">
        Carregando capítulos...
      </p>
    );

  }


  // Se tiver erro
  if (error) {

    return (
      <p className="status-message error-message">
        {error}
      </p>
    );

  }


  // Renderiza lista
  return (

    <div className="home-content">

      <h2 className="section-title">
        Capítulos
      </h2>

      <ul>

        {chapters.map((chapter) => (

          <li key={chapter.id}>

            <a
              href={chapter.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {chapter.title}
            </a>

          </li>

        ))}

      </ul>

    </div>

  );

}

// Exporta componente
export default Chapters;