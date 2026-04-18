// Define a URL base da API
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:10000/api"
).replace(/\/+$/, "");

// Função auxiliar para montar a URL final sem barra duplicada
function buildUrl(endpoint) {
  // Garante que o endpoint sempre comece com barra
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  // Monta a URL final
  return `${API_BASE_URL}${normalizedEndpoint}`;
}

// Função auxiliar para tratar respostas HTTP
async function handleResponse(response, errorMessage) {
  // Lê o retorno como texto primeiro para evitar quebra ao tentar converter HTML em JSON
  const rawText = await response.text();

  // Se a resposta não estiver ok, lança erro com mais contexto
  if (!response.ok) {
    throw new Error(rawText || errorMessage);
  }

  // Se não veio conteúdo, retorna objeto vazio seguro
  if (!rawText || !rawText.trim()) {
    return {};
  }

  // Tenta converter para JSON
  try {
    return JSON.parse(rawText);
  } catch {
    // Se não for JSON, lança erro amigável com parte do conteúdo
    throw new Error(
      `${errorMessage} Resposta inesperada da API: ${rawText.slice(0, 200)}`
    );
  }
}

// Função base para requisições GET
async function apiGet(endpoint, errorMessage) {
  // Faz a requisição com cabeçalhos compatíveis com o ngrok
  const response = await fetch(buildUrl(endpoint), {
    method: "GET",
    headers: {
      Accept: "application/json",
      "ngrok-skip-browser-warning": "true"
    }
  });

  // Trata e retorna a resposta
  return handleResponse(response, errorMessage);
}

// Busca a home estruturada de animes
export async function getAnimeHome() {
  // Faz a requisição para a rota da home
  return apiGet("/animes/home", "Erro ao buscar os blocos da home de animes.");
}


// Busca a lista de animes com filtros opcionais
export async function getAnimes({
  page = 1,
  letter = "",
  genre = "",
  type = ""
} = {}) {
  // Cria os parâmetros da URL
  const params = new URLSearchParams();

  // Adiciona a página somente se existir
  if (page) {
    params.set("page", String(page));
  }

  // Adiciona a letra somente se existir
  if (letter) {
    params.set("letter", String(letter));
  }

  // Adiciona o gênero somente se existir
  if (genre) {
    params.set("genre", String(genre));
  }

  // Adiciona o tipo somente se existir
  if (type) {
    params.set("type", String(type));
  }

  // Monta o endpoint final
  const endpoint = `/animes${
    params.toString() ? `?${params.toString()}` : ""
  }`;

  // Faz a requisição
  return apiGet(endpoint, "Erro ao buscar a lista de animes.");
}

// Busca animes por nome
export async function searchAnimes({
  query = "",
  page = 1
} = {}) {
  // Limpa o termo recebido
  const normalizedQuery = String(query || "").trim();

  // Se não houver termo, retorna estrutura vazia segura
  if (!normalizedQuery) {
    return {
      success: true,
      type: "anime_search",
      query: "",
      page: 1,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
      total: 0,
      data: []
    };
  }

  // Cria os parâmetros da URL
  const params = new URLSearchParams();

  // Adiciona o termo da busca
  params.set("q", normalizedQuery);

  // Adiciona a página
  params.set("page", String(page || 1));

  // Faz a requisição para a rota de busca
  return apiGet(
    `/animes/search?${params.toString()}`,
    "Erro ao buscar animes pelo nome."
  );
}

// Busca a lista de gêneros
export async function getAnimeGenres() {
  // Faz a requisição para a rota de gêneros
  return apiGet("/animes/genres", "Erro ao buscar a lista de gêneros.");
}

// Busca os detalhes completos de um anime pelo slug
export async function getAnimeDetailsBySlug(slug) {
  // Faz a requisição
  return apiGet(`/animes/${slug}`, "Erro ao buscar os detalhes do anime.");
}

// Busca os episódios de um anime pelo slug
export async function getAnimeEpisodesBySlug(slug) {
  // Faz a requisição
  return apiGet(
    `/animes/${slug}/episodes`,
    "Erro ao buscar os episódios do anime."
  );
}

// Busca o player de um episódio pelo slug e número
export async function getAnimeEpisodePlayer(slug, episodeNumber) {
  // Faz a requisição
  return apiGet(
    `/animes/${slug}/episode/${episodeNumber}`,
    "Erro ao buscar o player do episódio."
  );
}

// Busca a lista de mangás
export async function getMangas() {
  // Faz a requisição para a rota de mangás
  return apiGet("/mangas", "Erro ao buscar a lista de mangás.");
}

// Busca os detalhes completos de um mangá pelo slug
export async function getMangaDetailsBySlug(slug) {
  // Faz a requisição
  return apiGet(
    `/mangas/detalhes/${slug}`,
    "Erro ao buscar os detalhes do mangá."
  );
}

// Busca as páginas de um capítulo pelo slug
export async function getPagesByChapterSlug(slug) {
  // Faz a requisição
  return apiGet(
    `/capitulo/slug/${slug}`,
    "Erro ao buscar as páginas do capítulo."
  );
}

// Exporta a URL base caso algum componente precise dela
export { API_BASE_URL };