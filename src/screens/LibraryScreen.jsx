// Ecrã da biblioteca pessoal — lista os filmes guardados com filtro por estado
import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert,
} from 'react-native';
import useLibrary from '../hooks/useLibrary';
import {
  COLORS, LIBRARY_STATUS, LIBRARY_STATUS_LABEL,
} from '../config/constants';

const FILTERS = ['Todos', ...Object.values(LIBRARY_STATUS)];

function LibraryItem({ item, onPress, onRemove, shelfName }) {
  const imageUri = item.poster_path || null;

  return (
    <TouchableOpacity style={styles.item} onPress={() => onPress(item)}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.poster} />
      ) : (
        <View style={[styles.poster, styles.posterPlaceholder]}>
          <Text style={styles.placeholderText}>🎬</Text>
        </View>
      )}
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.itemYear}>
          {item.release_date ? item.release_date.split('-')[0] : ''}
        </Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            {LIBRARY_STATUS_LABEL[item.status]}
          </Text>
        </View>
        {shelfName ? <Text style={styles.shelfName}>{shelfName}</Text> : null}
      </View>
      <TouchableOpacity style={styles.removeBtn} onPress={() => onRemove(item)}>
        <Text style={styles.removeBtnText}>✕</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

function LibraryScreen({ navigation }) {
  const { library, shelves, removeFromLibrary } = useLibrary();
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [activeShelfId, setActiveShelfId] = useState('all');

  const statusFilteredLibrary = activeFilter === 'Todos'
    ? library
    : library.filter(item => item.status === activeFilter);
  const filteredLibrary = statusFilteredLibrary.filter(item => {
    if (activeShelfId === 'all') return true;
    if (activeShelfId === 'none') return !item.shelfIds?.length;
    return item.shelfIds?.includes(activeShelfId);
  });

  const handleMoviePress = (item) => {
    navigation.navigate('MovieDetail', { movieId: item.id, fallbackMovie: item });
  };

  const handleRemove = (item) => {
    Alert.alert(
      'Remover',
      `Remover "${item.title}" da biblioteca?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Remover', style: 'destructive', onPress: () => removeFromLibrary(item.id) },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.count}>
        {library.length} filme{library.length !== 1 ? 's' : ''}
      </Text>

      {/* Filtros de estado */}
      <FlatList
        horizontal
        data={FILTERS}
        keyExtractor={item => item}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.filterBtn,
              activeFilter === item && styles.filterBtnActive,
            ]}
            onPress={() => setActiveFilter(item)}
          >
            <Text
              style={[
                styles.filterText,
                activeFilter === item && styles.filterTextActive,
              ]}
            >
              {item === 'Todos' ? 'Todos' : LIBRARY_STATUS_LABEL[item]}
            </Text>
          </TouchableOpacity>
        )}
        style={styles.filtersList}
        contentContainerStyle={styles.filtersContent}
        showsHorizontalScrollIndicator={false}
      />

      {/* Filtros da Prateleira */}
      <FlatList
        horizontal
        data={[
          { id: 'all', name: 'Todas as prateleiras' },
          ...shelves,
          { id: 'none', name: 'Sem prateleira' },
        ]}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.filterBtn,
              activeShelfId === item.id && styles.filterBtnActive,
            ]}
            onPress={() => setActiveShelfId(item.id)}
          >
            <Text
              style={[
                styles.filterText,
                activeShelfId === item.id && styles.filterTextActive,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
        style={styles.filtersList}
        contentContainerStyle={styles.filtersContent}
        showsHorizontalScrollIndicator={false}
      />

      {library.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>A tua biblioteca está vazia</Text>
          <Text style={styles.emptySubText}>
            Pesquisa filmes e adiciona-os aqui
          </Text>
        </View>
      ) : filteredLibrary.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Sem filmes com estes filtros</Text>
        </View>
      ) : (
        <FlatList
          data={filteredLibrary}
          style={styles.listFlex}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <LibraryItem
              item={item}
              onPress={handleMoviePress}
              onRemove={handleRemove}
              shelfName={(item.shelfIds || [])
                .map(
                  shelfId => shelves.find(shelf => shelf.id === shelfId)?.name,
                )
                .filter(Boolean)
                .join(', ')}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const BUTTON_HEIGHT = 36;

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
    paddingBottom: 4,
  },
  count: {
    color: COLORS.textSecondary,
    fontSize: 13,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  shelfName: {
    color: COLORS.accent,
    fontSize: 11,
    marginTop: 4,
  },
  filtersList: {
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: 8,
  },
  filtersContent: {
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  filterBtn: {
    height: BUTTON_HEIGHT,
    minWidth: 84,
    paddingHorizontal: 14,
    borderRadius: BUTTON_HEIGHT / 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listFlex: {
    flex: 1,
  },
  filterBtnActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  filterText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  filterTextActive: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  list: {
    padding: 12,
  },
  item: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 10,
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 3,
  },
  poster: {
    width: 70,
    height: 100,
    resizeMode: 'cover',
  },
  posterPlaceholder: {
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 24,
  },
  itemInfo: {
    flex: 1,
    padding: 10,
    justifyContent: 'center',
  },
  itemTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemYear: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  statusBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: 'bold',
  },
  removeBtn: {
    padding: 12,
    justifyContent: 'center',
  },
  removeBtnText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emptyIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  emptyText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptySubText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
});

export default LibraryScreen;
