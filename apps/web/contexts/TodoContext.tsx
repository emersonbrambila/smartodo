"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Todo, TodoGroup } from '../types/todo';
import { toast } from '../hooks/useToast';

interface GenerateSmartTodoRequest {
  prompt: string;
  apiKey: string;
}

interface TodoContextType {
  todos: Todo[];
  completedTodos: Todo[];
  todoGroups: TodoGroup[];
  completedGroups: TodoGroup[];
  loading: boolean;
  error: string | null;
  apiAvailable: boolean;
  fetchTodos: () => Promise<void>;
  checkApiHealth: () => Promise<void>;
  createTodo: (todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Todo>;
  updateTodo: (id: string, updates: Partial<Todo>) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
  addNewGroup: (newGroup: TodoGroup) => void;
  generateSmartTodos: (request: GenerateSmartTodoRequest) => Promise<any>;
}

const TodoContext = createContext<TodoContextType | undefined>(undefined);

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [completedTodos, setCompletedTodos] = useState<Todo[]>([]);
  const [todoGroups, setTodoGroups] = useState<TodoGroup[]>([]);
  const [completedGroups, setCompletedGroups] = useState<TodoGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiAvailable, setApiAvailable] = useState(false);

  const checkApiHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/todo/health`);
      setApiAvailable(response.ok);
    } catch (err) {
      setApiAvailable(false);
    }
  };

  const fetchTodos = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/todo/list/groups`);

      if (!response.ok) {
        setError(`Erro ao carregar tarefas: ${response.status} ${response.statusText}`);
        setLoading(false);
        return;
      }

      const data = await response.json();
      
      const activeGroups = data.filter((group: TodoGroup) => {
        if (!group.todos || group.todos.length === 0) return true;
        return !group.todos.every(todo => todo.isCompleted);
      });
      
      const completedGroups = data.filter((group: TodoGroup) => {
        if (!group.todos || group.todos.length === 0) return false;
        return group.todos.every(todo => todo.isCompleted);
      });
      
      setTodoGroups(activeGroups);
      setCompletedGroups(completedGroups);
      
      const allTodos = data.flatMap((group: TodoGroup) => group.todos || []);
      setTodos(allTodos.filter((todo: Todo) => !todo.isCompleted));
      setCompletedTodos(allTodos.filter((todo: Todo) => todo.isCompleted));
      setLoading(false);
      
    } catch (err) {
      console.error('Erro ao buscar tarefas:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      setLoading(false);
    }
  };

  const createTodo = async (todoData: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch(`${API_BASE_URL}/todo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(todoData),
      });

      if (!response.ok) {
        throw new Error(`Erro ao criar tarefa: ${response.status}`);
      }

      const newTodo = await response.json();
      
      setTodos(prev => [newTodo, ...prev]);
      
      return newTodo;
    } catch (err) {
      console.error('Erro ao criar tarefa:', err);
      throw err;
    }
  };

  const updateTodo = async (id: string, updates: Partial<Todo>) => {
    const optimisticUpdate = (prev: Todo[]) => 
      prev.map(todo => todo.id === id ? { ...todo, ...updates } : todo);
    
    const optimisticGroupUpdate = (prev: TodoGroup[]) =>
      prev.map(group => ({
        ...group,
        todos: group.todos ? group.todos.map(todo => 
          todo.id === id ? { ...todo, ...updates } : todo
        ) : []
      }));

    if (updates.isCompleted === true) {
      const originalGroup = todoGroups.find(group => 
        group.todos && group.todos.some(todo => todo.id === id)
      );
      
      if (originalGroup && originalGroup.todos) {
        const uncompletedTasks = originalGroup.todos.filter(todo => !todo.isCompleted && todo.id !== id);
        
        if (uncompletedTasks.length === 0) {
          toast(
            "Grupo Concluído! 🎉", 
            `O grupo "${originalGroup.title}" foi movido para a aba de concluídos.`,
            "success"
          );
        }
      }
    }

    setTodos(optimisticUpdate);
    setCompletedTodos(optimisticUpdate);
    setTodoGroups(optimisticGroupUpdate);
    setCompletedGroups(optimisticGroupUpdate);

    try {
      const response = await fetch(`${API_BASE_URL}/todo/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        await fetchTodos();
        throw new Error(`Erro ao atualizar tarefa: ${response.status}`);
      }

      if (updates.isCompleted !== undefined) {
        setTimeout(() => {
          fetchTodos();
        }, 500);
      }
    } catch (err) {
      console.error('Erro ao atualizar tarefa:', err);
      throw err;
    }
  };

  const deleteTodo = async (id: string) => {
    const optimisticDelete = (prev: Todo[]) => prev.filter(todo => todo.id !== id);
    const optimisticGroupDelete = (prev: TodoGroup[]) =>
      prev.map(group => ({
        ...group,
        todos: group.todos ? group.todos.filter(todo => todo.id !== id) : []
      })).filter(group => !group.todos || group.todos.length > 0);

    setTodos(optimisticDelete);
    setCompletedTodos(optimisticDelete);
    setTodoGroups(optimisticGroupDelete);
    setCompletedGroups(optimisticGroupDelete);

    try {
      const response = await fetch(`${API_BASE_URL}/todo/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        await fetchTodos();
        throw new Error(`Erro ao deletar tarefa: ${response.status}`);
      }
    } catch (err) {
      console.error('Erro ao deletar tarefa:', err);
      throw err;
    }
  };

  const deleteGroup = async (id: string) => {
    setTodoGroups(prev => prev.filter(group => group.id !== id));
    setCompletedGroups(prev => prev.filter(group => group.id !== id));

    try {
      const response = await fetch(`${API_BASE_URL}/todo/group/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        await fetchTodos();
        throw new Error(`Erro ao deletar grupo: ${response.status}`);
      }
    } catch (err) {
      console.error('Erro ao deletar grupo:', err);
      throw err;
    }
  };

  const addNewGroup = (newGroup: TodoGroup) => {

    // Atualização otimística imediata
    const isCompleted = newGroup.todos && newGroup.todos.length > 0 
      ? newGroup.todos.every(todo => todo.isCompleted)
      : false;
    
    if (isCompleted) {
      setCompletedGroups(prev => [newGroup, ...prev]);
    } else {
      setTodoGroups(prev => {
        return [newGroup, ...prev];
      });
    }
    
    // Também atualizar todos individuais
    if (newGroup.todos) {
      const newTodos = newGroup.todos.filter(todo => !todo.isCompleted);
      const newCompletedTodos = newGroup.todos.filter(todo => todo.isCompleted);
      
      setTodos(prev => [...newTodos, ...prev]);
      setCompletedTodos(prev => [...newCompletedTodos, ...prev]);
    }
  };

  const generateSmartTodos = async ({ prompt, apiKey }: GenerateSmartTodoRequest) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/todo/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao gerar tarefas');
      }

      const result = await response.json();
      
      if (result.todoGroupId) {
        try {
          const groupResponse = await fetch(`${API_BASE_URL}/todo/group/${result.todoGroupId}`);
          if (groupResponse.ok) {
            const newGroup = await groupResponse.json();
            addNewGroup(newGroup);
          }
        } catch (fetchError) {

        }
      }
      
      return result;
    } catch (err) {

      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
    checkApiHealth();
  }, []);

  const value = {
    todos,
    completedTodos,
    todoGroups,
    completedGroups,
    loading,
    error,
    apiAvailable,
    fetchTodos,
    checkApiHealth,
    createTodo,
    updateTodo,
    deleteTodo,
    deleteGroup,
    addNewGroup,
    generateSmartTodos
  };

  return (
    <TodoContext.Provider value={value}>
      {children}
    </TodoContext.Provider>
  );
}

export function useTodos() {
  const context = useContext(TodoContext);
  if (context === undefined) {
    throw new Error('useTodos deve ser usado dentro de um TodoProvider');
  }
  return context;
}