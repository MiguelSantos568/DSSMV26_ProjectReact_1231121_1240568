import React, { useState } from 'react';
import {
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import useLibrary from '../hooks/useLibrary';
import LoadingSpinner from '../components/LoadingSpinner';
import { COLORS } from '../config/constants';

function StorageBoxCard({ box, expanded, onPress, onDelete }) {
  const items = Array.isArray(box.items) ? box.items : [];

  return (
    <View style={styles.boxCard}>
      <TouchableOpacity
        style={styles.boxHeader}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
      >
        <Text style={styles.boxIcon}>📦</Text>
        <View style={styles.boxInfo}>
          <Text style={styles.boxTitle}>{box.tag}</Text>
          {box.location ? <Text style={styles.boxLocation}>{box.location}</Text> : null}
          <Text style={styles.boxCount}>
            {items.length} {items.length === 1 ? 'filme' : 'filmes'}
          </Text>
        </View>
        <Text style={styles.expandIcon}>{expanded ? '−' : '+'}</Text>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.boxContents}>
          {items.length === 0 ? (
            <Text style={styles.emptyBoxText}>Esta caixa ainda não tem filmes.</Text>
          ) : (
            items.map((item, index) => (
              <Text
                key={String(item.id ?? index)}
                style={styles.movieTitle}
                numberOfLines={1}
              >
                {item.title || 'Filme'}
              </Text>
            ))
          )}
          <TouchableOpacity
            style={styles.deleteBoxButton}
            onPress={onDelete}
            accessibilityRole="button"
            accessibilityLabel={`Eliminar caixa ${box.tag}`}
          >
            <Text style={styles.deleteBoxButtonText}>Eliminar caixa</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function BoxScreen() {
  const {
    storageBoxes, libraryLoaded, createStorageBox, deleteStorageBox,
  } = useLibrary();
  const [expandedBoxId, setExpandedBoxId] = useState(null);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newBoxTag, setNewBoxTag] = useState('');
  const [newBoxLocation, setNewBoxLocation] = useState('');
  const [nameError, setNameError] = useState('');
  const [locationError, setLocationError] = useState('');

  if (!libraryLoaded) {
    return <LoadingSpinner message="A carregar caixas de armazenamento..." />;
  }

  const handleCreateBox = () => {
    const tag = newBoxTag.trim();
    const location = newBoxLocation.trim();
    if (!tag) {
      setNameError('Introduz um nome para a caixa.');
      return;
    }
    if (!location) {
      setLocationError('Introduz a localização da caixa.');
      return;
    }

    const boxId = createStorageBox(tag, location);
    if (!boxId) {
      setNameError('Já existe uma caixa com esse nome.');
      return;
    }

    setExpandedBoxId(boxId);
    setNewBoxTag('');
    setNewBoxLocation('');
    setNameError('');
    setLocationError('');
    setCreateModalVisible(false);
  };

  const closeCreateModal = () => {
    setCreateModalVisible(false);
    setNewBoxTag('');
    setNewBoxLocation('');
    setNameError('');
    setLocationError('');
  };

  const confirmDeleteBox = (box) => {
    Alert.alert(
      'Eliminar caixa',
      `Queres eliminar a caixa "${box.tag}"? Os filmes da biblioteca não serão eliminados.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            deleteStorageBox(box.id);
            setExpandedBoxId(currentId => (currentId === box.id ? null : currentId));
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setCreateModalVisible(true)}
        accessibilityRole="button"
      >
        <Text style={styles.createButtonText}>+ Criar nova caixa</Text>
      </TouchableOpacity>

      <FlatList
        data={storageBoxes}
        keyExtractor={box => String(box.id)}
        renderItem={({ item }) => (
          <StorageBoxCard
            box={item}
            expanded={expandedBoxId === item.id}
            onPress={() => setExpandedBoxId(
              expandedBoxId === item.id ? null : item.id,
            )}
            onDelete={() => confirmDeleteBox(item)}
          />
        )}
        ListEmptyComponent={(
          <Text style={styles.emptyListText}>
            Ainda não criaste nenhuma caixa.
          </Text>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={createModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeCreateModal}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalKeyboard}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Criar caixa</Text>
              <TextInput
                style={styles.nameInput}
                value={newBoxTag}
                onChangeText={value => {
                  setNewBoxTag(value);
                  if (nameError) setNameError('');
                }}
                placeholder="Tag da caixa"
                placeholderTextColor={COLORS.textSecondary}
                maxLength={40}
                autoCapitalize="sentences"
                returnKeyType="next"
                accessibilityLabel="Nome da nova caixa"
              />
              {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
              <TextInput
                style={styles.nameInput}
                value={newBoxLocation}
                onChangeText={value => {
                  setNewBoxLocation(value);
                  if (locationError) setLocationError('');
                }}
                placeholder="Localização"
                placeholderTextColor={COLORS.textSecondary}
                maxLength={100}
                autoCapitalize="sentences"
                returnKeyType="done"
                onSubmitEditing={handleCreateBox}
                accessibilityLabel="Localização da nova caixa"
              />
              {locationError ? <Text style={styles.errorText}>{locationError}</Text> : null}
              <TouchableOpacity style={styles.saveButton} onPress={handleCreateBox}>
                <Text style={styles.saveButtonText}>Criar caixa</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={closeCreateModal}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  createButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    padding: 13,
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
  },
  createButtonText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: 'bold',
  },
  list: {
    padding: 12,
    paddingTop: 4,
    flexGrow: 1,
  },
  boxCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
  },
  boxHeader: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  boxIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  boxInfo: {
    flex: 1,
  },
  boxTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  boxLocation: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 3,
  },
  boxCount: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 3,
  },
  expandIcon: {
    color: COLORS.accent,
    fontSize: 24,
    paddingLeft: 12,
  },
  boxContents: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyBoxText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    paddingVertical: 8,
  },
  movieTitle: {
    color: COLORS.text,
    fontSize: 14,
    paddingVertical: 8,
  },
  deleteBoxButton: {
    alignItems: 'center',
    borderColor: COLORS.accent,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
    padding: 10,
  },
  deleteBoxButtonText: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: 'bold',
  },
  emptyListText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalKeyboard: {
    flex: 1,
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.secondary,
    borderRadius: 14,
    padding: 20,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: 'bold',
  },
  modalHint: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 6,
  },
  nameInput: {
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 16,
  },
  errorText: {
    color: COLORS.warning,
    fontSize: 13,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
  },
});

export default BoxScreen;
