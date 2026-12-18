// Hook para operações com filmes — pesquisa, detalhe e filmes populares
import { useCallback, useContext, useRef } from 'react';
import AppContext from '../context/AppContext';
import {
  fetchPopularMovies,
  searchMovies,
  fetchMovieDetail,
} from '../services/movieService';
import {
  FETCH_POPULAR_START, FETCH_POPULAR_SUCCESS, FETCH_POPULAR_ERROR,
  FETCH_SEARCH_START, FETCH_SEARCH_SUCCESS, FETCH_SEARCH_ERROR,
  FETCH_MOVIE_DETAIL_START, FETCH_MOVIE_DETAIL_SUCCESS, FETCH_MOVIE_DETAIL_ERROR,
  SET_SEARCH_QUERY, CLEAR_SEARCH,
} from '../context/actions/movieActions';

const useMovies = () => {
  const { state, dispatch } = useContext(AppContext);
  const searchRequestId = useRef(0);

  const getPopularMovies = async () => {
    dispatch({ type: FETCH_POPULAR_START });
    try {
      const movies = await fetchPopularMovies();
      dispatch({ type: FETCH_POPULAR_SUCCESS, payload: movies });
    } catch (error) {
      dispatch({ type: FETCH_POPULAR_ERROR, payload: error.message });
    }
  };

  const searchForMovies = async (query) => {
    if (!query.trim()) {
      searchRequestId.current += 1;
      dispatch({ type: CLEAR_SEARCH });
      return;
    }

    const requestId = ++searchRequestId.current;
    dispatch({ type: FETCH_SEARCH_START });
    try {
      const movies = await searchMovies(query);
      if (requestId === searchRequestId.current) {
        dispatch({ type: FETCH_SEARCH_SUCCESS, payload: movies });
      }
    } catch (error) {
      if (requestId === searchRequestId.current) {
        dispatch({ type: FETCH_SEARCH_ERROR, payload: error.message });
      }
    }
  };

  const getMovieDetail = useCallback(async (movieId) => {
    dispatch({ type: FETCH_MOVIE_DETAIL_START });
    try {
      const movie = await fetchMovieDetail(movieId);
      dispatch({ type: FETCH_MOVIE_DETAIL_SUCCESS, payload: movie });
    } catch (error) {
      dispatch({ type: FETCH_MOVIE_DETAIL_ERROR, payload: error.message });
    }
  }, [dispatch]);

  const setQuery = (query) => {
    searchRequestId.current += 1;
    dispatch({ type: SET_SEARCH_QUERY, payload: query });
  };

  return {
    popularMovies: state.popularMovies,
    searchResults: state.searchResults,
    selectedMovie: state.selectedMovie,
    loadingPopular: state.loadingPopular,
    loadingSearch: state.loadingSearch,
    loadingDetail: state.loadingDetail,
    searchQuery: state.searchQuery,
    errorPopular: state.errorPopular,
    errorSearch: state.errorSearch,
    errorDetail: state.errorDetail,
    getPopularMovies,
    searchForMovies,
    getMovieDetail,
    setQuery,
  };
};

export default useMovies;
