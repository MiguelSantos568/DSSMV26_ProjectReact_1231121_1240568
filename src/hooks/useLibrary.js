// Hook para gerir a biblioteca — adicionar, remover e atualizar estado dos filmes
import { useContext, useEffect } from 'react';
import AppContext from '../context/AppContext';
import { persistLibrary } from '../services/libraryService';
import {
  ADD_TO_LIBRARY,
  REMOVE_FROM_LIBRARY,
  UPDATE_LIBRARY_ITEM,
} from '../context/actions/movieActions';
import { LIBRARY_STATUS } from '../config/constants';

const useLibrary = () => {
  const { state, dispatch } = useContext(AppContext);

  // Persiste a biblioteca sempre que ela muda
  useEffect(() => {
    persistLibrary(state.library);
  }, [state.library]);

  // CREATE - adicionar filme à biblioteca (protegido contra duplicados)
  const addToLibrary = (movie, status = LIBRARY_STATUS.WANT_TO_WATCH) => {
    if (isInLibrary(movie.id)) return; // já existe, ignorar
    const item = {
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path, // URL completa (iTunes)
      release_date: movie.release_date,
      genres: movie.genres,
      overview: movie.overview,
      status,
      addedAt: new Date().toISOString(),
    };
    dispatch({ type: ADD_TO_LIBRARY, payload: item });
  };

  // DELETE - remover filme da biblioteca
  const removeFromLibrary = (movieId) => {
    dispatch({ type: REMOVE_FROM_LIBRARY, payload: movieId });
  };

  // UPDATE - atualizar estado do filme
  const updateStatus = (movieId, status) => {
    dispatch({ type: UPDATE_LIBRARY_ITEM, payload: { id: movieId, status } });
  };

  // READ - verificar se um filme está na biblioteca
  const isInLibrary = (movieId) => {
    return state.library.some(item => item.id === movieId);
  };

  // READ - obter item da biblioteca
  const getLibraryItem = (movieId) => {
    return state.library.find(item => item.id === movieId);
  };

  return {
    library: state.library,
    addToLibrary,
    removeFromLibrary,
    updateStatus,
    isInLibrary,
    getLibraryItem,
  };
};

export default useLibrary;
