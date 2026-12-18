// Serviço de filmes - iTunes Search API (Apple)
import axios from 'axios';

const ITUNES_BASE = 'https://itunes.apple.com';

// Imagem em resolução maior
const getArtwork = (url) =>
  url ? url.replace('100x100bb', '600x600bb').replace('53x53bb', '600x600bb') : null;

// Extrair ID do RSS — tenta pelo atributo, depois pelo URL como fallback
const extractRSSId = (entry) => {
  const attrId = entry.id?.attributes?.['im:id'];
  if (attrId) return attrId;
  // fallback: extrair /id123456789 da URL
  const url = entry.id?.label || '';
  const match = url.match(/\/id(\d+)/);
  return match ? match[1] : null;
};

// Converter entrada do RSS (top movies) para o nosso modelo
const mapRSSEntry = (entry) => ({
  id: extractRSSId(entry),
  title: entry['im:name']?.label || '',
  poster_path: getArtwork(
    entry['im:image']?.[2]?.label || entry['im:image']?.[0]?.label,
  ),
  release_date: entry['im:releaseDate']?.label?.split('T')[0] || '',
  overview: entry.summary?.label || '',
  genres: entry.category?.attributes?.label || '',
  director: entry['im:artist']?.label || '',
  rating: entry['im:contentAdvisoryRating']?.label || '',
});

// Converter resultado da pesquisa/lookup para o nosso modelo
const mapSearchResult = (item) => ({
  id: item.trackId?.toString(),
  title: item.trackName || '',
  poster_path: getArtwork(item.artworkUrl100),
  release_date: item.releaseDate?.split('T')[0] || '',
  overview: item.longDescription || item.shortDescription || '',
  genres: item.primaryGenreName || '',
  director: item.artistName || '',
  rating: item.contentAdvisoryRating || '',
  runtime: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 60000) : null,
});

// GET - filmes populares (top movies Portugal)
export const fetchPopularMovies = async () => {
  const response = await axios.get(`${ITUNES_BASE}/pt/rss/topmovies/limit=25/json`);
  const entries = response.data?.feed?.entry || [];
  return entries.map(mapRSSEntry).filter(m => m.id); // ignorar entradas sem ID
};

// GET - pesquisar filmes
export const searchMovies = async (query) => {
  const term = query?.trim();
  if (!term) return [];

  const response = await axios.get(`${ITUNES_BASE}/search`, {
    params: { term, attribute: 'movieTerm', limit: 50, country: 'pt' },
  });
  const results = Array.isArray(response.data?.results) ? response.data.results : [];

  return results
    .filter(item => item.kind === 'feature-movie' && item.trackId)
    .map(mapSearchResult)
    .filter(movie => movie.title);
};

// GET - detalhes de um filme
export const fetchMovieDetail = async (movieId) => {
  const response = await axios.get(`${ITUNES_BASE}/lookup`, {
    params: { id: movieId },
  });
  const results = response.data?.results || [];
  // Procurar o resultado que seja mesmo um filme (não artista/app)
  const movie = results.find(
    r => r.kind === 'feature-movie' || r.wrapperType === 'track',
  ) || results[0];
  if (!movie || !movie.trackName) throw new Error('Filme não encontrado');
  return mapSearchResult(movie);
};
