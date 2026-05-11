import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: 'work' | 'personal' | 'shopping' | 'health' | 'other';
  dueDate?: string; // ISO string format for storage
  createdAt: string; // ISO string format for storage
}

interface TaskContextType {
  tasks: Task[];
  addTask: (title: string, description: string, priority?: 'low' | 'medium' | 'high', category?: Task['category'], dueDate?: Date) => void;
  toggleComplete: (id: string) => void;
  deleteTask: (id: string) => void;
  editTask: (id: string, title: string, description: string, priority: 'low' | 'medium' | 'high', category: Task['category'], dueDate?: Date) => void;
  sortTasks: (sortBy: 'priority' | 'dueDate' | 'createdAt') => Task[];
  getTaskById: (id: string) => Task | undefined;
  isOverdue: (task: Task) => boolean;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);
const STORAGE_KEY = '@smart_task_manager_tasks';

const defaultTasks: Task[] = [
  { 
    id: '1', 
    title: 'Welcome to Smart Task Manager', 
    description: 'This is your first task. Complete it to get started!', 
    completed: false, 
    priority: 'medium', 
    category: 'personal', 
    createdAt: new Date().toISOString() 
  },
];

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>(defaultTasks);
  const [isLoading, setIsLoading] = useState(true);

  // Load tasks from storage on mount
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.log('Error loading tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveTasks = async (newTasks: Task[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
      setTasks(newTasks);
    } catch (error) {
      console.log('Error saving tasks:', error);
    }
  };

  const addTask = (title: string, description: string, priority: 'low' | 'medium' | 'high' = 'medium', category: Task['category'] = 'other', dueDate?: Date) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      description,
      completed: false,
      priority,
      category,
      dueDate: dueDate ? dueDate.toISOString() : undefined,
      createdAt: new Date().toISOString(),
    };
    saveTasks([...tasks, newTask]);
  };

  const toggleComplete = (id: string) => {
    const updatedTasks = tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks(updatedTasks);
  };

  const deleteTask = (id: string) => {
    const updatedTasks = tasks.filter(task => task.id !== id);
    saveTasks(updatedTasks);
  };

  const editTask = (id: string, title: string, description: string, priority: 'low' | 'medium' | 'high', category: Task['category'], dueDate?: Date) => {
    const updatedTasks = tasks.map(task => 
      task.id === id 
        ? { ...task, title, description, priority, category, dueDate: dueDate ? dueDate.toISOString() : task.dueDate } 
        : task
    );
    saveTasks(updatedTasks);
  };

  const sortTasks = (sortBy: 'priority' | 'dueDate' | 'createdAt'): Task[] => {
    const sorted = [...tasks];
    
    if (sortBy === 'priority') {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (sortBy === 'dueDate') {
      return sorted.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else {
      return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  };

  const getTaskById = (id: string) => tasks.find(task => task.id === id);

  const isOverdue = (task: Task) => {
    if (!task.dueDate || task.completed) return false;
    return new Date(task.dueDate) < new Date() && new Date(task.dueDate).toDateString() !== new Date().toDateString();
  };

  const value: TaskContextType = {
    tasks,
    addTask,
    toggleComplete,
    deleteTask,
    editTask,
    sortTasks,
    getTaskById,
    isOverdue,
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};