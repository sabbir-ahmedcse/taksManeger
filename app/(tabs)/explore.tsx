import React from 'react';
import { StyleSheet, FlatList, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTasks } from '@/hooks/use-tasks';

export default function CompletedScreen() {
  const { tasks, isOverdue } = useTasks();
  const completedTasks = tasks.filter(task => task.completed);
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter(task => !task.completed).length;
  const overdueTasks = tasks.filter(task => !task.completed && isOverdue(task)).length;

  // Calculate category breakdown
  const categoryBreakdown: Record<string, { total: number; completed: number }> = {
    work: { total: 0, completed: 0 },
    personal: { total: 0, completed: 0 },
    shopping: { total: 0, completed: 0 },
    health: { total: 0, completed: 0 },
    other: { total: 0, completed: 0 },
  };

  tasks.forEach(task => {
    categoryBreakdown[task.category].total++;
    if (task.completed) {
      categoryBreakdown[task.category].completed++;
    }
  });

  // Calculate priority breakdown
  const priorityBreakdown: Record<string, number> = { low: 0, medium: 0, high: 0 };
  tasks.forEach(task => {
    if (!task.completed) {
      priorityBreakdown[task.priority]++;
    }
  });

  const categoryColors: Record<string, string> = {
    work: '#0066FF',
    personal: '#FF6B6B',
    shopping: '#FFD93D',
    health: '#6BCB77',
    other: '#9D84B7',
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  const renderTask = ({ item }: { item: typeof tasks[0] }) => {
    const categoryColor = categoryColors[item.category];

    return (
      <ThemedView style={styles.taskItem}>
        <IconSymbol name="checkmark.circle.fill" size={24} color="#4CAF50" />
        <ThemedView style={styles.taskContent}>
          <ThemedView style={styles.taskHeader}>
            <ThemedText style={styles.taskTitle}>{item.title}</ThemedText>
            <ThemedView style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <ThemedText style={styles.categoryBadgeText}>{item.category.slice(0, 3).toUpperCase()}</ThemedText>
            </ThemedView>
          </ThemedView>
          {item.description ? (
            <ThemedText style={styles.taskDescription}>{item.description}</ThemedText>
          ) : null}
          <ThemedView style={styles.taskMeta}>
            {item.dueDate && (
              <ThemedText style={styles.dueDate}>Completed: {formatDate(item.dueDate)}</ThemedText>
            )}
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  };

  return (
    <ThemedView style={styles.container}>
      {/* Statistics Header */}
      <LinearGradient
        colors={['#764ba2', '#667eea']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.statisticsHeader}
      >
        <View style={styles.statsOverlay}>
          <ThemedText style={styles.statsTitle}>Task Statistics</ThemedText>
          
          {/* Completion Progress */}
          <ThemedView style={styles.progressSection}>
            <ThemedText style={styles.progressLabel}>Overall Progress</ThemedText>
            <ThemedView style={styles.progressBar}>
              <ThemedView style={[styles.progressFill, { width: `${completionPercentage}%` }]} />
            </ThemedView>
            <ThemedText style={styles.progressText}>{completionPercentage}% Complete</ThemedText>
          </ThemedView>

          {/* Quick Stats */}
          <ThemedView style={styles.quickStats}>
            <ThemedView style={styles.statBox}>
              <ThemedText style={styles.statNumber}>{totalTasks}</ThemedText>
              <ThemedText style={styles.statLabel}>Total</ThemedText>
            </ThemedView>
            <ThemedView style={styles.statBox}>
              <ThemedText style={styles.statNumber}>{pendingTasks}</ThemedText>
              <ThemedText style={styles.statLabel}>Pending</ThemedText>
            </ThemedView>
            <ThemedView style={styles.statBox}>
              <ThemedText style={styles.statNumber}>{completedTasks.length}</ThemedText>
              <ThemedText style={styles.statLabel}>Done</ThemedText>
            </ThemedView>
            <ThemedView style={styles.statBox}>
              <ThemedText style={[styles.statNumber, { color: '#E53E3E' }]}>{overdueTasks}</ThemedText>
              <ThemedText style={styles.statLabel}>Overdue</ThemedText>
            </ThemedView>
          </ThemedView>
        </View>
      </LinearGradient>

      {/* Category Breakdown */}
      <ThemedView style={styles.breakdownSection}>
        <ThemedText style={styles.breakdownTitle}>By Category</ThemedText>
        {Object.entries(categoryBreakdown).map(([category, data]) => (
          data.total > 0 && (
            <ThemedView key={category} style={styles.breakdownItem}>
              <ThemedView style={[styles.categoryDot, { backgroundColor: categoryColors[category] }]} />
              <ThemedView style={styles.breakdownInfo}>
                <ThemedText style={styles.categoryName}>{category.charAt(0).toUpperCase() + category.slice(1)}</ThemedText>
                <ThemedText style={styles.breakdownStats}>
                  {data.completed}/{data.total} completed
                </ThemedText>
              </ThemedView>
              <ThemedView style={styles.breakdownPercentage}>
                <ThemedText style={styles.percentageText}>
                  {Math.round((data.completed / data.total) * 100)}%
                </ThemedText>
              </ThemedView>
            </ThemedView>
          )
        ))}
      </ThemedView>

      {/* Priority Breakdown */}
      <ThemedView style={styles.breakdownSection}>
        <ThemedText style={styles.breakdownTitle}>Pending by Priority</ThemedText>
        <ThemedView style={styles.priorityGrid}>
          <ThemedView style={styles.priorityItem}>
            <ThemedView style={[styles.priorityDot, { backgroundColor: '#4CAF50' }]} />
            <ThemedText style={styles.priorityLabel}>Low</ThemedText>
            <ThemedText style={styles.priorityCount}>{priorityBreakdown.low}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.priorityItem}>
            <ThemedView style={[styles.priorityDot, { backgroundColor: '#FF9800' }]} />
            <ThemedText style={styles.priorityLabel}>Medium</ThemedText>
            <ThemedText style={styles.priorityCount}>{priorityBreakdown.medium}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.priorityItem}>
            <ThemedView style={[styles.priorityDot, { backgroundColor: '#F44336' }]} />
            <ThemedText style={styles.priorityLabel}>High</ThemedText>
            <ThemedText style={styles.priorityCount}>{priorityBreakdown.high}</ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>

      {/* Completed Tasks List */}
      <ThemedView style={styles.completedHeader}>
        <ThemedText style={styles.completedTitle}>Completed Tasks ({completedTasks.length})</ThemedText>
      </ThemedView>
      <FlatList
        data={completedTasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        style={styles.list}
        ListEmptyComponent={
          <ThemedView style={styles.empty}>
            <IconSymbol name="checkmark.circle" size={48} color="#CCCCCC" />
            <ThemedText style={styles.emptyText}>No completed tasks yet</ThemedText>
            <ThemedText style={styles.emptySubtext}>Complete tasks from the home screen!</ThemedText>
          </ThemedView>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  statisticsHeader: {
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  statsOverlay: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 25,
  },
  statsTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  progressSection: {
    marginBottom: 20,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  progressBar: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 5,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '900',
    color: 'white',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },
  breakdownSection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F0F0',
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 12,
  },
  breakdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  breakdownInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 2,
  },
  breakdownStats: {
    fontSize: 12,
    color: '#718096',
  },
  breakdownPercentage: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
  },
  percentageText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#667eea',
  },
  priorityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  priorityItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
  },
  priorityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  priorityLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 4,
  },
  priorityCount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#2D3748',
  },
  completedHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  completedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3748',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  count: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  countText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    marginVertical: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  taskContent: {
    flex: 1,
    marginLeft: 12,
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
    textDecorationLine: 'line-through',
    color: '#666',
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
    color: '#999',
    textDecorationLine: 'line-through',
    marginBottom: 6,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dueDate: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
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