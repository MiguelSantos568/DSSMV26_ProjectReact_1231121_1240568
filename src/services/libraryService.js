// Funções para guardar e carregar a biblioteca no AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

const LIBRARY_KEY = '@biblioteca_filmes';

// Carrega a biblioteca guardada (retorna array vazio se não houver nada)
export const loadLibrary = async () => {
  const data = await AsyncStorage.getItem(LIBRARY_KEY);
  if (!data) return { items: [], shelves: [], boxes: [] };

  const saved = JSON.parse(data);
  if (Array.isArray(saved)) {
    return { items: saved, shelves: [], boxes: [] };
  }
  if (!saved || typeof saved !== 'object') {
    return { items: [], shelves: [], boxes: [] };
  }

  return {
    items: Array.isArray(saved.items) ? saved.items : [],
    shelves: Array.isArray(saved.shelves) ? saved.shelves : [],
    boxes: Array.isArray(saved.boxes)
      ? saved.boxes
      : (Array.isArray(saved.storageBoxes) ? saved.storageBoxes : []),
  };
};

// Guarda o estado atual da biblioteca (chamado sempre que o estado muda)
export const persistLibrary = async (library, shelves = [], boxes = []) => {
  await AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify({ items: library, shelves, boxes }));
};
