import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../config/constants';

function AboutScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🎬</Text>
      <Text style={styles.title}>Biblioteca de Filmes</Text>
      <Text style={styles.subtitle}>DSSMV 2026/27</Text>
      <Text style={styles.info}>Gustavo Abrantes - 1231121</Text>
      <Text style={styles.info}>Miguel Santos - 1240568</Text>
      <Text style={styles.desc}>
        Aplicação móvel para gerir a tua biblioteca de filmes pessoal. Pesquisa
        filmes, adiciona à tua coleção e acompanha o que já viste.
      </Text>
      <Text style={styles.tech}>
        React Native • Flux • iTunes API • Supabase
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  icon: { fontSize: 60, marginBottom: 16 },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: { color: COLORS.accent, fontSize: 15, marginBottom: 20 },
  info: { color: COLORS.warning, fontSize: 14, marginBottom: 4 },
  desc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 20,
    marginBottom: 16,
  },
  tech: { color: COLORS.gold, fontSize: 12 },
});

export default AboutScreen;
