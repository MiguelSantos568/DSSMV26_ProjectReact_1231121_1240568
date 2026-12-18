// Ecrã de detalhe de um filme — recebe o ID via navegação e vai buscar os detalhes
import React, { useEffect, useState } from 'react';
import {
  View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, Alert, Modal,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import useMovies from '../hooks/useMovies';
import useLibrary from '../hooks/useLibrary';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import {
  COLORS, LIBRARY_STATUS, LIBRARY_STATUS_LABEL,
} from '../config/constants';

function MovieDetailScreen({ route }) {
  const { movieId, fallbackMovie } = route.params;

  const { selectedMovie, loadingDetail, errorDetail, getMovieDetail } = useMovies();
  const {
    isInLibrary, getLibraryItem, addToLibrary, removeFromLibrary, updateStatus,
    shelves, createShelf, libraryLoaded,
  } = useLibrary();
  const [shelfModalVisible, setShelfModalVisible] = useState(false);
  const [newShelfName, setNewShelfName] = useState('');

  useEffect(() => {
    getMovieDetail(movieId);
  }, [movieId]);

  if (loadingDetail && !fallbackMovie) {
    return <LoadingSpinner message="A carregar detalhes..." />;
  }

  if ((errorDetail || !selectedMovie) && !fallbackMovie) {
    return <ErrorMessage message={errorDetail || 'Erro ao carregar filme'} onRetry={() => getMovieDetail(movieId)} />;
  }

  // Se a API ainda não respondeu, usa os dados que já tínhamos da lista
  const movie = selectedMovie || fallbackMovie;
  const inLibrary = isInLibrary(movie.id);
  const libraryItem = getLibraryItem(movie.id);
  const imageUri = movie.poster_path || null;
  const year = movie.release_date ? movie.release_date.split('-')[0] : '';
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}min` : '';
  const genres = movie.genres || '';
  const director = movie.director || '';

  const handleLibraryAction = () => {
    if (inLibrary) {
      Alert.alert(
        'Remover da Biblioteca',
        `Tens a certeza que queres remover "${movie.title}"?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Remover', style: 'destructive', onPress: () => removeFromLibrary(movie.id) },
        ],
      );
    } else {
      setShelfModalVisible(true);
    }
  };

  const handleAddToLibrary = (shelfId = null) => {
    addToLibrary(movie, undefined, shelfId);
    setShelfModalVisible(false);
    setNewShelfName('');
    Alert.alert('Adicionado!', `"${movie.title}" adicionado à tua biblioteca.`);
  };

  const handleCreateShelfAndAdd = () => {
    const shelfId = createShelf(newShelfName);
    if (!shelfId) {
      Alert.alert('Prateleira sem nome', 'Introduz um nome para a prateleira.');
      return;
    }
    handleAddToLibrary(shelfId);
  };

  const handleStatusChange = (status) => {
    updateStatus(movie.id, status);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {imageUri && (
        <Image source={{ uri: imageUri }} style={styles.poster} />
      )}

      <View style={styles.content}>
        <Text style={styles.title}>{movie.title}</Text>

        <View style={styles.meta}>
          <Text style={styles.metaText}>{year}</Text>
          {runtime ? <Text style={styles.metaText}> • {runtime}</Text> : null}
          {movie.rating ? <Text style={styles.metaText}> • {movie.rating}</Text> : null}
        </View>

        {genres ? <Text style={styles.genres}>{genres}</Text> : null}
        {director ? <Text style={styles.director}>Realizado por {director}</Text> : null}

        {movie.overview ? (
          <>
            <Text style={styles.sectionTitle}>Sinopse</Text>
            <Text style={styles.overview}>{movie.overview}</Text>
          </>
        ) : null}

        {/* Botão de adicionar/remover da biblioteca */}
        <TouchableOpacity
          style={[styles.libraryBtn, inLibrary && styles.libraryBtnRemove]}
          onPress={handleLibraryAction}
          disabled={!libraryLoaded}
        >
          <Text style={styles.libraryBtnText}>
            {!libraryLoaded
              ? 'A carregar biblioteca...'
              : inLibrary ? '✕ Remover da Biblioteca' : '+ Adicionar à Biblioteca'}
          </Text>
        </TouchableOpacity>

        {/* Atualizar a estante */}
        {/* ToDo */}

        {/* Atualizar estado (apenas se estiver na biblioteca) */}
        {inLibrary && (
          <View style={styles.statusSection}>
            <Text style={styles.sectionTitle}>Estado</Text>
            <View style={styles.statusButtons}>
              {Object.values(LIBRARY_STATUS).map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusBtn,
                    libraryItem?.status === status && styles.statusBtnActive,
                  ]}
                  onPress={() => handleStatusChange(status)}
                >
                  <Text style={[
                    styles.statusBtnText,
                    libraryItem?.status === status && styles.statusBtnTextActive,
                  ]}>
                    {LIBRARY_STATUS_LABEL[status]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
      <Modal
        visible={shelfModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setShelfModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalKeyboard}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Adicionar à Biblioteca</Text>
              <Text style={styles.modalHint}>Escolhe uma prateleira ou adiciona sem prateleira.</Text>

              <ScrollView style={styles.shelfChoices}>
                {shelves.map(shelf => (
                  <TouchableOpacity
                    key={shelf.id}
                    style={styles.shelfChoice}
                    onPress={() => handleAddToLibrary(shelf.id)}
                  >
                    <Text style={styles.shelfChoiceText}>{shelf.name}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={styles.shelfChoice}
                  onPress={() => handleAddToLibrary()}
                >
                  <Text style={styles.shelfChoiceText}>Sem prateleira</Text>
                </TouchableOpacity>
              </ScrollView>

              <TextInput
                style={styles.shelfInput}
                value={newShelfName}
                onChangeText={setNewShelfName}
                placeholder="Nome de uma nova prateleira"
                placeholderTextColor={COLORS.textSecondary}
                maxLength={40}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.createShelfBtn} onPress={handleCreateShelfAndAdd}>
                <Text style={styles.createShelfBtnText}>Criar prateleira e adicionar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelModalBtn}
                onPress={() => setShelfModalVisible(false)}
              >
                <Text style={styles.cancelModalText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  poster: {
    width: '100%',
    height: 450,
    resizeMode: 'cover',
  },
  content: {
    padding: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  genres: {
    color: COLORS.accent,
    fontSize: 13,
    marginBottom: 4,
  },
  director: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  overview: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  libraryBtn: {
    backgroundColor: COLORS.accent,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  libraryBtnRemove: {
    backgroundColor: COLORS.secondary,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  libraryBtnText: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 15,
  },
  statusSection: {
    marginTop: 16,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  statusBtnActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  statusBtnText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  statusBtnTextActive: {
    color: COLORS.text,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    maxHeight: '85%',
    backgroundColor: COLORS.secondary,
    borderRadius: 14,
    padding: 20,
  },
  modalKeyboard: {
    flex: 1,
    justifyContent: 'center',
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  modalHint: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 12,
  },
  shelfChoices: {
    maxHeight: 180,
  },
  shelfChoice: {
    padding: 13,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    marginBottom: 7,
  },
  shelfChoiceText: {
    color: COLORS.text,
    fontSize: 14,
  },
  shelfInput: {
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 10,
  },
  createShelfBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  createShelfBtnText: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  cancelModalBtn: {
    padding: 12,
    alignItems: 'center',
  },
  cancelModalText: {
    color: COLORS.textSecondary,
  },
});

export default MovieDetailScreen;
