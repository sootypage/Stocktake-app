import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { colors, radius, spacing } from '../theme';
import { CountSession } from '../types';
import { CountsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<CountsStackParamList, 'CountSessions'>;

export function CountSessionsScreen({ navigation }: Props) {
  const { data, createSession, deleteSession } = useStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');

  const start = () => {
    const session = createSession(name);
    setName('');
    setModalVisible(false);
    navigation.navigate('CountSessionDetail', { sessionId: session.id });
  };

  const confirmDelete = (session: CountSession) => {
    Alert.alert('Delete count', `Delete "${session.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteSession(session.id),
      },
    ]);
  };

  const renderItem = ({ item }: { item: CountSession }) => {
    const counted = Object.keys(item.entries).length;
    const done = item.status === 'completed';
    return (
      <Pressable
        style={styles.card}
        onPress={() =>
          navigation.navigate('CountSessionDetail', { sessionId: item.id })
        }
        onLongPress={() => confirmDelete(item)}
      >
        <View style={[styles.statusDot, done ? styles.dotDone : styles.dotActive]} />
        <View style={styles.cardMain}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>
            {done
              ? `Completed ${new Date(item.completedAt ?? 0).toLocaleDateString()}`
              : 'In progress'}{' '}
            · {counted} item{counted === 1 ? '' : 's'} counted
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={data.sessions}
        keyExtractor={(s) => s.id}
        renderItem={renderItem}
        contentContainerStyle={
          data.sessions.length === 0 ? styles.empty : styles.listContent
        }
        ListEmptyComponent={
          <EmptyState
            icon="clipboard-outline"
            title="No stock counts yet"
            message="Start a count to walk through items and record physical quantities, then commit them in one go."
          />
        }
      />

      <Pressable style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={30} color="#fff" />
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>New stock count</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. June warehouse count"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoFocus
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="secondary"
                onPress={() => setModalVisible(false)}
                style={styles.modalBtn}
              />
              <Button title="Start" onPress={start} style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  listContent: { padding: spacing.lg, gap: spacing.md, paddingBottom: 96 },
  empty: { flexGrow: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  dotActive: { backgroundColor: colors.warning },
  dotDone: { backgroundColor: colors.success },
  cardMain: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modal: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  modalActions: { flexDirection: 'row', gap: spacing.md },
  modalBtn: { flex: 1 },
});
