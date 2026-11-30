// Ecrã de pesquisa — busca filmes na iTunes API com debounce
import React, { useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, StyleSheet, TouchableOpacity,
} from 'react-native';
import useMovies from '../hooks/useMovies';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { COLORS } from '../config/constants';

function SearchScreen({ navigation }) {
  const {
    searchResults, loadingSearch, errorSearch, searchQuery,
    searchForMovies, setQuery,
  } = useMovies();

  // Espera 500ms depois de parar de escrever antes de pesquisar
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        searchForMovies(searchQuery);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleMoviePress = (movie) => {
    navigation.navigate('MovieDetail', { movieId: movie.id, fallbackMovie: movie });
  };

  const handleClear = () => {
    setQuery('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Pesquisar filmes..."
          placeholderTextColor={COLORS.textSecondary}
          value={searchQuery}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {loadingSearch && <LoadingSpinner message="A pesquisar..." />}

      {!loadingSearch && errorSearch && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Erro: {errorSearch}</Text>
        </View>
      )}

      {!loadingSearch && !errorSearch && searchQuery && searchResults.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Nenhum resultado encontrado</Text>
        </View>
      )}

      {!loadingSearch && !searchQuery && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Escreve o título de um filme</Text>
        </View>
      )}

      {!loadingSearch && searchResults.length > 0 && (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          renderItem={({ item }) => (
            <MovieCard movie={item} onPress={handleMoviePress} />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 12,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    paddingVertical: 12,
  },
  clearBtn: {
    padding: 8,
  },
  clearText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  list: {
    paddingHorizontal: 6,
    paddingBottom: 16,
  },
});

export default SearchScreen;
