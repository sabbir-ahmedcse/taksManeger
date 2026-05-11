import React, { useState, useMemo } from 'react';
import { StyleSheet, FlatList, TouchableOpacity, Alert, TextInput, View } from 'react-native';
import { Link, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTasks } from '@/hooks/use-tasks';

type FilterCategory = 'all' | 'work' | 'personal' | 'shopping' | 'health' | 'other';

export default function HomeScreen() {
  const { tasks, toggleComplete, deleteTask, isOverdue } = useTasks();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [filterPriority, setFilterPriority] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'dueDate' | 'createdAt'>('createdAt');

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const filteredTasks = useMemo(() => {
    let filtered = tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           task.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
      const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
      return !task.completed && matchesSearch && matchesCategory && matchesPriority;
    });

    // Apply sorting
    if (sortBy === 'priority') {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      filtered.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (sortBy === 'dueDate') {
      filtered.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return filtered;
  }, [tasks, searchQuery, filterCategory, filterPriority, sortBy]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  const categoryColors: Record<string, string> = {
    work: '#0066FF',
    personal: '#FF6B6B',
    shopping: '#FFD93D',
    health: '#6BCB77',
    other: '#9D84B7',
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', onPress: () => deleteTask(id) },
    ]);
  };

  const renderTask = ({ item }: { item: typeof tasks[0] }) => {
    const priorityColor = {
      low: '#4CAF50',
      medium: '#FF9800',
      high: '#F44336',
    }[item.priority];

    const categoryColor = categoryColors[item.category];
    const overdue = isOverdue(item);

    const formatDate = (dateString?: string) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString();
    };

    return (
      <ThemedView style={[styles.taskItem, item.completed && styles.completedItem]}>
        <TouchableOpacity onPress={() => toggleComplete(item.id)} style={styles.checkbox}>
          <IconSymbol 
            name={item.completed ? 'checkmark.circle.fill' : 'circle'} 
            size={24} 
            color={item.completed ? 'green' : priorityColor} 
          />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.taskContent}
          onPress={() => router.push({ pathname: '/edit-task', params: { taskId: item.id } })}
        >
          <ThemedView style={styles.taskHeader}>
            <ThemedView style={{ flex: 1 }}>
              <ThemedText style={[styles.taskTitle, item.completed && styles.completedText]}>
                {item.title}
              </ThemedText>
            </ThemedView>
            <ThemedView style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <ThemedText style={styles.categoryBadgeText}>{item.category.slice(0, 3).toUpperCase()}</ThemedText>
            </ThemedView>
          </ThemedView>
          {item.description ? (
            <ThemedText style={[styles.taskDescription, item.completed && styles.completedText]}>
              {item.description}
            </ThemedText>
          ) : null}
          <ThemedView style={styles.taskMeta}>
            <ThemedView style={[styles.priorityBadge, { backgroundColor: priorityColor }]}>
              <ThemedText style={styles.priorityText}>{item.priority.toUpperCase()}</ThemedText>
            </ThemedView>
            {overdue && (
              <ThemedView style={styles.overdueBadge}>
                <ThemedText style={styles.overdueText}>⚠ OVERDUE</ThemedText>
              </ThemedView>
            )}
            {item.dueDate && (
              <ThemedText style={[styles.dueDate, item.completed && styles.completedText, overdue && styles.overdueDate]}>
                {formatDate(item.dueDate)}
              </ThemedText>
            )}
          </ThemedView>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteButton}>
          <IconSymbol name="trash" size={20} color="red" />
        </TouchableOpacity>
      </ThemedView>
    );
  };

  return (
    <ThemedView style={styles.container}>
      {/* Professional Gradient Banner */}
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb', '#f5576c']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        <View style={styles.bannerOverlay}>
          <ThemedText style={styles.bannerTitle}>Smart Task Manager</ThemedText>
          <ThemedText style={styles.bannerDate}>{currentDate}</ThemedText>
          <ThemedText style={styles.bannerSubtitle}>Stay organized, stay productive</ThemedText>
        </View>
      </LinearGradient>

      <ThemedView style={styles.header}>
        <ThemedView style={styles.summary}>
          <ThemedView style={styles.summaryItem}>
            <ThemedText style={styles.summaryNumber}>{totalTasks}</ThemedText>
            <ThemedText style={styles.summaryLabel}>Total</ThemedText>
          </ThemedView>
          <ThemedView style={styles.summaryItem}>
            <ThemedText style={[styles.summaryNumber, { color: '#FF9800' }]}>{pendingTasks}</ThemedText>
            <ThemedText style={styles.summaryLabel}>Pending</ThemedText>
          </ThemedView>
          <ThemedView style={styles.summaryItem}>
            <ThemedText style={[styles.summaryNumber, { color: '#4CAF50' }]}>{completedTasks}</ThemedText>
            <ThemedText style={styles.summaryLabel}>Done</ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.searchContainer}>
        <IconSymbol name="magnifyingglass" size={18} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </ThemedView>

      <ThemedView style={styles.filterContainer}>
        <TouchableOpacity 
          style={[styles.filterButton, filterCategory === 'all' && styles.filterButtonActive]}
          onPress={() => setFilterCategory('all')}
        >
          <ThemedText style={[styles.filterText, filterCategory === 'all' && styles.filterTextActive]}>All</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filterCategory === 'work' && styles.filterButtonActive]}
          onPress={() => setFilterCategory('work')}
        >
          <ThemedText style={[styles.filterText, filterCategory === 'work' && styles.filterTextActive]}>Work</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filterCategory === 'personal' && styles.filterButtonActive]}
          onPress={() => setFilterCategory('personal')}
        >
          <ThemedText style={[styles.filterText, filterCategory === 'personal' && styles.filterTextActive]}>Personal</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filterCategory === 'shopping' && styles.filterButtonActive]}
          onPress={() => setFilterCategory('shopping')}
        >
          <ThemedText style={[styles.filterText, filterCategory === 'shopping' && styles.filterTextActive]}>Shopping</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.sortContainer}>
        <ThemedText style={styles.sortLabel}>Sort by:</ThemedText>
        <TouchableOpacity 
          style={[styles.sortButton, sortBy === 'createdAt' && styles.sortButtonActive]}
          onPress={() => setSortBy('createdAt')}
        >
          <ThemedText style={[styles.sortText, sortBy === 'createdAt' && styles.sortTextActive]}>Recent</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.sortButton, sortBy === 'priority' && styles.sortButtonActive]}
          onPress={() => setSortBy('priority')}
        >
          <ThemedText style={[styles.sortText, sortBy === 'priority' && styles.sortTextActive]}>Priority</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.sortButton, sortBy === 'dueDate' && styles.sortButtonActive]}
          onPress={() => setSortBy('dueDate')}
        >
          <ThemedText style={[styles.sortText, sortBy === 'dueDate' && styles.sortTextActive]}>Due Date</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        style={styles.list}
        ListEmptyComponent={
          <ThemedView style={styles.empty}>
            <IconSymbol name="checkmark.circle.fill" size={48} color="#CCCCCC" />
            <ThemedText style={styles.emptyText}>No tasks to show</ThemedText>
            <ThemedText style={styles.emptySubtext}>Add a new task to get started!</ThemedText>
          </ThemedView>
        }
      />
      <Link href="/modal" asChild>
        <TouchableOpacity style={styles.fab}>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGradient}
          >
            <IconSymbol name="plus" size={28} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  banner: {
    height: 200,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  bannerOverlay: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: 55,
    paddingBottom: 25,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  bannerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    letterSpacing: 1,
  },
  bannerDate: {
    fontSize: 18,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  bannerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    fontStyle: 'italic',
    fontWeight: '500',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  summaryItem: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 15,
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 15,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E1E5E9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
    color: '#2D3748',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: '#E1E5E9',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filterButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  filterText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: 'white',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
    gap: 8,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginRight: 8,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E1E5E9',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sortButtonActive: {
    backgroundColor: '#764ba2',
    borderColor: '#764ba2',
  },
  sortText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  sortTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 18,
    marginVertical: 8,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F3F4',
  },
  completedItem: {
    backgroundColor: '#F8F9FA',
    borderColor: '#E8EAED',
    opacity: 0.8,
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  taskContent: {
    flex: 1,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryBadgeText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '700',
  },
  taskDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  priorityText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '700',
  },
  overdueBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: '#E53E3E',
  },
  overdueText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '700',
  },
  dueDate: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
  },
  overdueDate: {
    color: '#E53E3E',
    fontWeight: '600',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  deleteButton: {
    padding: 6,
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  fabGradient: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
});
