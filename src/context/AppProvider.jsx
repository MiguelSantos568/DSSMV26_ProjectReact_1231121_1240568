// AppProvider - envolve a app e disponibiliza o estado global via Context
import React, { useReducer, useEffect } from 'react';
import AppContext from './AppContext';
import movieReducer, { initialState } from './reducers/movieReducer';
import { loadLibrary } from '../services/libraryService';
import { LOAD_LIBRARY } from './actions/movieActions';

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(movieReducer, initialState);

  // Carrega a biblioteca guardada no AsyncStorage quando a app abre
  useEffect(() => {
    const initLibrary = async () => {
      try {
        const saved = await loadLibrary();
        dispatch({ type: LOAD_LIBRARY, payload: saved });
      } catch (error) {
        console.error('Erro ao carregar biblioteca:', error);
        dispatch({ type: LOAD_LIBRARY, payload: [] });
      }
    };
    initLibrary();
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}
