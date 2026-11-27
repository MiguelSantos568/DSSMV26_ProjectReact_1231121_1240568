// Reducer - função pura que gere as transições de estado da app
import {
  FETCH_POPULAR_START, FETCH_POPULAR_SUCCESS, FETCH_POPULAR_ERROR,
  FETCH_SEARCH_START, FETCH_SEARCH_SUCCESS, FETCH_SEARCH_ERROR,
  FETCH_MOVIE_DETAIL_START, FETCH_MOVIE_DETAIL_SUCCESS, FETCH_MOVIE_DETAIL_ERROR,
  LOAD_LIBRARY, ADD_TO_LIBRARY, REMOVE_FROM_LIBRARY, UPDATE_LIBRARY_ITEM,
  SET_SEARCH_QUERY, CLEAR_SEARCH, CLEAR_ERROR,
} from '../actions/movieActions';

export const initialState = {
  popularMovies: [],
  searchResults: [],
  selectedMovie: null,
  library: [],
  loadingPopular: false,
  loadingSearch: false,
  loadingDetail: false,
  errorPopular: null,   // erro específico da listagem
  errorSearch: null,    // erro específico da pesquisa
  errorDetail: null,    // erro específico do detalhe
  searchQuery: '',
};

const movieReducer = (state, action) => {
  switch (action.type) {

    // --- Popular Movies ---
    case FETCH_POPULAR_START:
      return { ...state, loadingPopular: true, errorPopular: null };

    case FETCH_POPULAR_SUCCESS:
      return { ...state, loadingPopular: false, popularMovies: action.payload };

    case FETCH_POPULAR_ERROR:
      return { ...state, loadingPopular: false, errorPopular: action.payload };

    // --- Search ---
    case FETCH_SEARCH_START:
      return { ...state, loadingSearch: true, errorSearch: null };

    case FETCH_SEARCH_SUCCESS:
      return { ...state, loadingSearch: false, searchResults: action.payload };

    case FETCH_SEARCH_ERROR:
      return { ...state, loadingSearch: false, errorSearch: action.payload };

    // --- Movie Detail ---
    case FETCH_MOVIE_DETAIL_START:
      return { ...state, loadingDetail: true, selectedMovie: null, errorDetail: null };

    case FETCH_MOVIE_DETAIL_SUCCESS:
      return { ...state, loadingDetail: false, selectedMovie: action.payload };

    case FETCH_MOVIE_DETAIL_ERROR:
      return { ...state, loadingDetail: false, errorDetail: action.payload };

    // --- Library CRUD ---
    case LOAD_LIBRARY:
      return { ...state, library: action.payload };

    case ADD_TO_LIBRARY:
      return { ...state, library: [...state.library, action.payload] };

    case REMOVE_FROM_LIBRARY:
      return {
        ...state,
        library: state.library.filter(item => item.id !== action.payload),
      };

    case UPDATE_LIBRARY_ITEM:
      return {
        ...state,
        library: state.library.map(item =>
          item.id === action.payload.id
            ? { ...item, ...action.payload }
            : item,
        ),
      };

    // --- Search Query ---
    case SET_SEARCH_QUERY:
      return { ...state, searchQuery: action.payload };

    case CLEAR_SEARCH:
      return { ...state, searchQuery: '', searchResults: [] };

    // --- Error ---
    case CLEAR_ERROR:
      return { ...state, errorPopular: null, errorSearch: null, errorDetail: null };

    default:
      return state;
  }
};

export default movieReducer;
