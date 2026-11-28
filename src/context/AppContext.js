// Contexto global da app — partilha o estado e o dispatch entre todos os componentes
import React from 'react';
import { initialState } from './reducers/movieReducer';

const AppContext = React.createContext({
  state: initialState,
  dispatch: () => {},
});

export default AppContext;
