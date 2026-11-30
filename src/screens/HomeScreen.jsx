// Ecrã principal — mostra os filmes mais populares em Portugal
import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import useMovies from '../hooks/useMovies';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { COLORS } from '../config/constants';

function HomeScreen({ navigation }) {
  const { popularMovies, loadingPopular, errorPopular, getPopularMovies } = useMovies();

  useEffect(() => {
    getPopularMovies();
  }, []);

  if (loadingPopular) {
    return <LoadingSpinner message="A carregar filmes populares..." />;
  }

  if (errorPopular) {
    return <ErrorMessage message={errorPopular} onRetry={getPopularMovies} />;
  }

  const handleMoviePress = (movie) => {
    navigation.navigate('MovieDetail', { movieId: movie.id, fallbackMovie: movie });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Em Destaque</Text>
      <FlatList
        data={popularMovies}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        renderItem={({ item }) => (
          <MovieCard movie={item} onPress={handleMoviePress} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  header: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: 'bold',
    padding: 16,
  },
  list: {
    paddingHorizontal: 6,
    paddingBottom: 16,
  },
});

export default HomeScreen;
