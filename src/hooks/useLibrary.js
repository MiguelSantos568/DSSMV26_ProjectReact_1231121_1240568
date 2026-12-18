// Hook para gerir a biblioteca — adicionar, remover e atualizar estado dos filmes
import { useContext, useEffect } from 'react';
import AppContext from '../context/AppContext';
import { persistLibrary } from '../services/libraryService';
import { LIBRARY_STATUS } from '../config/constants';
import {
  ADD_TO_LIBRARY,
  REMOVE_FROM_LIBRARY,
  UPDATE_LIBRARY_ITEM,
  ADD_SHELF,
  REMOVE_SHELF,
  ADD_STORAGE_BOX,
  REMOVE_STORAGE_BOX,
} from '../context/actions/movieActions';

const useLibrary = () => {
  const { state, dispatch } = useContext(AppContext);

  // Persiste a biblioteca sempre que ela muda
  useEffect(() => {
    if (!state.libraryLoaded) return;
    persistLibrary(state.library, state.shelves, state.storageBoxes);
  }, [state.library, state.shelves, state.storageBoxes, state.libraryLoaded]);

  // CREATE - adicionar filme à biblioteca (protegido contra duplicados)
  // ToDo: pode haver duplicados se forem em formatos diferentes
  const addToLibrary = (movie, status = LIBRARY_STATUS.WANT_TO_WATCH, shelfId = null) => {
    if (isInLibrary(movie.id)) return; // já existe, ignorar
    const item = {
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      genres: movie.genres,
      overview: movie.overview,
      status,
      shelfIds: shelfId ? [shelfId] : [],
      addedAt: new Date().toISOString(),
    };
    dispatch({ type: ADD_TO_LIBRARY, payload: item });
  };

  const createShelf = name => {
    const trimmedName = String(name || '').trim();
    if (!trimmedName) return null;

    const existing = state.shelves.find(
      shelf => shelf.name.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (existing) return existing.id;

    const shelf = {
      id: `shelf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: trimmedName,
      genre: '',
    };
    dispatch({ type: ADD_SHELF, payload: shelf });
    return shelf.id;
  };

  const createStorageBox = (tag, location) => {
    const trimmedTag = String(tag || '').trim();
    const trimmedLocation = String(location || '').trim();
    if (!trimmedTag || !trimmedLocation) return null;

    const exists = state.storageBoxes.some(
      box => box.tag.toLowerCase() === trimmedTag.toLowerCase(),
    );
    if (exists) return null;

    const box = {
      id: `box-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      tag: trimmedTag,
      location: trimmedLocation,
      items: [],
    };
    dispatch({ type: ADD_STORAGE_BOX, payload: box });
    return box.id;
  };

  const deleteStorageBox = boxId => {
    if (!state.storageBoxes.some(box => box.id === boxId)) return false;
    dispatch({ type: REMOVE_STORAGE_BOX, payload: boxId });
    return true;
  };

  const deleteShelf = name => {
    const trimmedName = String(name || '').trim();
    if (!trimmedName) return null;

    dispatch({ type: REMOVE_SHELF });
    return null; // TODO not null ofc
  };

  // DELETE - remover filme da biblioteca
  const removeFromLibrary = (movieId) => {
    dispatch({ type: REMOVE_FROM_LIBRARY, payload: movieId });
  };

  // UPDATE - atualizar estado do filme
  const updateStatus = (movieId, status) => {
    dispatch({ type: UPDATE_LIBRARY_ITEM, payload: { id: movieId, status } });
  };

  const updateShelf = (movieId, shelfId = null) => {
    const movieExists = state.library.some(item => item.id === movieId);
    const shelfExists = !shelfId || state.shelves.some(shelf => shelf.id === shelfId);
    if (!movieExists || !shelfExists) return false;

    dispatch({
      type: UPDATE_LIBRARY_ITEM,
      payload: { id: movieId, shelfIds: shelfId ? [shelfId] : [] },
    });
    return true;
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
    shelves: state.shelves,
    storageBoxes: state.storageBoxes,
    libraryLoaded: state.libraryLoaded,
    addToLibrary,
    createShelf,
    createStorageBox,
    deleteStorageBox,
    deleteShelf,
    removeFromLibrary,
    updateStatus,
    updateShelf,
    isInLibrary,
    getLibraryItem,
  };
};

export default useLibrary;
