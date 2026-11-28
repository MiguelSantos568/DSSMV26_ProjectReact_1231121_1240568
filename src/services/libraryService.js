// Funções para guardar e carregar a biblioteca no AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

const LIBRARY_KEY = '@biblioteca_filmes';

// Carrega a biblioteca guardada (retorna array vazio se não houver nada)
export const loadLibrary = async () => {
  const data = await AsyncStorage.getItem(LIBRARY_KEY);
  return data ? JSON.parse(data) : [];
};

// Guarda o estado atual da biblioteca (chamado sempre que o estado muda)
export const persistLibrary = async (library) => {
  await AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
};
