// Cartão de filme — usado nas listas de popular e pesquisa
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../config/constants';

function MovieCard({ movie, onPress }) {
  const imageUri = movie.poster_path || null;
  const year = movie.release_date ? movie.release_date.split('-')[0] : '';

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(movie)}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.poster} />
      ) : (
        <View style={styles.posterPlaceholder}>
          <Text style={styles.placeholderText}>Sem imagem</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{movie.title}</Text>
        <Text style={styles.year}>{year}</Text>
        {movie.genres ? <Text style={styles.genre} numberOfLines={1}>{movie.genres}</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    margin: 6,
    width: 150,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  poster: {
    width: '100%',
    height: 220,
    resizeMode: 'cover',
  },
  posterPlaceholder: {
    width: '100%',
    height: 220,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  info: {
    padding: 8,
  },
  title: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  year: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginBottom: 4,
  },
  genre: {
    color: COLORS.accent,
    fontSize: 10,
    marginTop: 2,
  },
});

export default MovieCard;
