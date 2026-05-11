import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import DatePicker from 'react-native-date-picker';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTasks } from '@/hooks/use-tasks';
import { IconSymbol } from '@/components/ui/icon-symbol';

type Category = 'work' | 'personal' | 'shopping' | 'health' | 'other';

export default function ModalScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [category, setCategory] = useState<Category>('personal');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const { addTask } = useTasks();

  const categoryColors: Record<Category, string> = {
    work: '#0066FF',
    personal: '#FF6B6B',
    shopping: '#FFD93D',
    health: '#6BCB77',
    other: '#9D84B7',
  };

  const handleSave = () => {
    if (title.trim()) {
      addTask(title.trim(), description.trim(), priority, category, dueDate || undefined);
      router.back();
    }
  };

  const PriorityButton = ({ value, label, color }: { value: 'low' | 'medium' | 'high', label: string, color: string }) => (
    <TouchableOpacity
      style={[styles.priorityButton, priority === value && { backgroundColor: color }]}
      onPress={() => setPriority(value)}
    >
      <ThemedText style={[styles.priorityText, priority === value && styles.priorityTextSelected]}>
        {label}
      </ThemedText>
    </TouchableOpacity>
  );

  const CategoryButton = ({ value, label, color }: { value: Category, label: string, color: string }) => (
    <TouchableOpacity
      style={[styles.categoryButton, category === value && { backgroundColor: color }]}
      onPress={() => setCategory(value)}
    >
      <ThemedText style={[styles.categoryText, category === value && styles.categoryTextSelected]}>
        {label}
      </ThemedText>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.content}>
          <ThemedText type="title" style={styles.title}>Add New Task</ThemedText>
          
          <TextInput
            style={styles.input}
            placeholder="Task Title *"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
            maxLength={50}
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Task Description (optional)"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            maxLength={200}
          />

          <ThemedView style={styles.prioritySection}>
            <ThemedText style={styles.sectionTitle}>Priority</ThemedText>
            <ThemedView style={styles.priorityButtons}>
              <PriorityButton value="low" label="Low" color="#4CAF50" />
              <PriorityButton value="medium" label="Medium" color="#FF9800" />
              <PriorityButton value="high" label="High" color="#F44336" />
            </ThemedView>
          </ThemedView>

          <ThemedView style={styles.categorySection}>
            <ThemedText style={styles.sectionTitle}>Category</ThemedText>
            <ThemedView style={styles.categoryGrid}>
              <CategoryButton value="work" label="Work" color={categoryColors.work} />
              <CategoryButton value="personal" label="Personal" color={categoryColors.personal} />
              <CategoryButton value="shopping" label="Shopping" color={categoryColors.shopping} />
            </ThemedView>
            <ThemedView style={styles.categoryGrid}>
              <CategoryButton value="health" label="Health" color={categoryColors.health} />
              <CategoryButton value="other" label="Other" color={categoryColors.other} />
            </ThemedView>
          </ThemedView>

          <ThemedView style={styles.dueDateSection}>
            <ThemedText style={styles.sectionTitle}>Due Date</ThemedText>
            <TouchableOpacity 
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <IconSymbol name="calendar" size={20} color="#667eea" />
              <ThemedText style={styles.dateButtonText}>
                {dueDate ? dueDate.toLocaleDateString() : 'Set a due date'}
              </ThemedText>
            </TouchableOpacity>
            {dueDate && (
              <TouchableOpacity 
                style={styles.removeDateButton}
                onPress={() => setDueDate(null)}
              >
                <ThemedText style={styles.removeDateText}>Remove due date</ThemedText>
              </TouchableOpacity>
            )}
          </ThemedView>

          <DatePicker
            modal
            open={showDatePicker}
            date={dueDate || new Date()}
            onConfirm={(date) => {
              setDueDate(date);
              setShowDatePicker(false);
            }}
            onCancel={() => {
              setShowDatePicker(false);
            }}
          />
          
          <TouchableOpacity 
            style={[styles.button, !title.trim() && styles.buttonDisabled]} 
            onPress={handleSave}
            disabled={!title.trim()}
          >
            <ThemedText style={styles.buttonText}>Save Task</ThemedText>
          </TouchableOpacity>
          
          <Link href="/" dismissTo style={styles.cancelLink}>
            <ThemedText type="link">Cancel</ThemedText>
          </Link>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  content: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 30,
    fontSize: 28,
    fontWeight: '800',
    color: '#2D3748',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E1E5E9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#F8F9FA',
    color: '#2D3748',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  prioritySection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  priorityButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  priorityButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E1E5E9',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  priorityText: {
    fontSize: 14,
    color: '#718096',
    fontWeight: '600',
  },
  priorityTextSelected: {
    color: 'white',
    fontWeight: '700',
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 10,
  },
  categoryButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E1E5E9',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryText: {
    fontSize: 13,
    color: '#718096',
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: 'white',
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#667eea',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonDisabled: {
    backgroundColor: '#A0AEC0',
    shadowColor: '#A0AEC0',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  cancelLink: {
    alignSelf: 'center',
  },
  dueDateSection: {
    marginBottom: 24,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E1E5E9',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F8F9FA',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dateButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2D3748',
  },
  removeDateButton: {
    marginTop: 12,
    paddingVertical: 8,
  },
  removeDateText: {
    fontSize: 14,
    color: '#E53E3E',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
