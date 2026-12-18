// Reducer - função pura que gere as transições de estado da app
import {
  FETCH_POPULAR_START, FETCH_POPULAR_SUCCESS, FETCH_POPULAR_ERROR,
  FETCH_SEARCH_START, FETCH_SEARCH_SUCCESS, FETCH_SEARCH_ERROR,
  FETCH_MOVIE_DETAIL_START, FETCH_MOVIE_DETAIL_SUCCESS, FETCH_MOVIE_DETAIL_ERROR,
  LOAD_LIBRARY, ADD_TO_LIBRARY, REMOVE_FROM_LIBRARY, UPDATE_LIBRARY_ITEM, ADD_SHELF,
  ADD_STORAGE_BOX, REMOVE_STORAGE_BOX, SET_SEARCH_QUERY, CLEAR_SEARCH, CLEAR_ERROR,
} from '../actions/movieActions';

export const initialState = {
  popularMovies: [],
  searchResults: [],
  selectedMovie: null,
  library: [],
  shelves: [],
  storageBoxes: [],
  libraryLoaded: false,
  loadingPopular: false,
  loadingSearch: false,
  loadingDetail: false,
  errorPopular: null,   // erro específico da listagem
  errorSearch: null,    // erro específico da pesquisa
  errorDetail: null,    // erro específico do detalhe
  searchQuery: '',
};

const normalizeStorageBoxes = (payload) => {
  const boxes = Array.isArray(payload?.boxes)
    ? payload.boxes
    : (Array.isArray(payload?.storageBoxes) ? payload.storageBoxes : []);

  return boxes
    .filter(box => box && typeof box === 'object' && String(box.tag || '').trim())
    .map((box, index) => ({
      ...box,
      id: box.id || `box-${index}`,
      tag: String(box.tag).trim(),
      location: String(box.location || '').trim(),
      items: Array.isArray(box.items) ? box.items : [],
    }));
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
      return {
        ...state,
        libraryLoaded: true,
        library: Array.isArray(action.payload)
          ? action.payload.map(item => ({
            ...item,
            shelfIds: Array.isArray(item.shelfIds) ? item.shelfIds : [],
          }))
          : (action.payload?.items || []).map(item => ({
            ...item,
            shelfIds: Array.isArray(item.shelfIds) ? item.shelfIds : [],
          })),
        shelves: Array.isArray(action.payload) ? [] : (action.payload?.shelves || []),
        storageBoxes: normalizeStorageBoxes(action.payload),
      };

    case ADD_TO_LIBRARY:
      return { ...state, library: [...state.library, action.payload] };

    case ADD_SHELF:
      return state.shelves.some(shelf => shelf.id === action.payload.id)
        ? state
        : { ...state, shelves: [...state.shelves, action.payload] };

    case ADD_STORAGE_BOX:
      return state.storageBoxes.some(box => box.id === action.payload.id)
        ? state
        : { ...state, storageBoxes: [...state.storageBoxes, action.payload] };

    case REMOVE_STORAGE_BOX:
      return {
        ...state,
        storageBoxes: state.storageBoxes.filter(box => box.id !== action.payload),
      };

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
      return {
        ...state,
        searchQuery: action.payload,
        searchResults: [],
        loadingSearch: false,
        errorSearch: null,
      };

    case CLEAR_SEARCH:
      return {
        ...state,
        searchQuery: '',
        searchResults: [],
        loadingSearch: false,
        errorSearch: null,
      };

    // --- Error ---
    case CLEAR_ERROR:
      return { ...state, errorPopular: null, errorSearch: null, errorDetail: null };

    default:
      return state;
  }
};

export default movieReducer;
