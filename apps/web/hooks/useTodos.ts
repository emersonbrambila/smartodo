"use client";

import { GenerateSmartTodoRequest, Todo, TodoGroup } from '@/types/todo';
import { useState, useEffect } from 'react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [completedTodos, setCompletedTodos] = useState<Todo[]>([]);
  const [todoGroups, setTodoGroups] = useState<TodoGroup[]>([]);
  const [completedGroups, setCompletedGroups] = useState<TodoGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiAvailable, setApiAvailable] = useState<boolean | null>(null);

  const checkApiHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/todo/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setApiAvailable(true);
        setError(null);
        return true;
      } else {
        setApiAvailable(false);
        setError(`API não respondeu corretamente (${response.status})`);
        return false;
      }
    } catch (err) {
      setApiAvailable(false);
      return false;
    }
  };

  const fetchTodos = async () => {
    // Primeiro verifica se a API está disponível
    const isApiHealthy = await checkApiHealth();

    if (!isApiHealthy) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/todo/list/groups`);

      if (!response.ok) {
        setError(`Erro ao carregar tarefas: ${response.status} ${response.statusText}`);
        setLoading(false);
        return;
      }

      const data = await response.json();

      // Separar grupos completados dos ativos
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
      if (err instanceof TypeError && err.message === 'Failed to fetch') {
        setError(`Não foi possível conectar com a API em ${API_BASE_URL}. Verifique se a API está rodando.`);
      } else {
        setError(`Erro ao carregar tarefas: ${err}`);
      }
      setLoading(false);
    }
  };

  const updateTodo = async (id: string, data: Partial<Todo>) => {
    try {
      // Atualização otimista - atualizar UI primeiro
      setTodoGroups(prev => prev.map(group => ({
        ...group,
        todos: group.todos?.map(todo =>
          todo.id === id ? { ...todo, ...data } : todo
        ) || []
      })));

      const response = await fetch(`${API_BASE_URL}/todo/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        // Reverter mudanças se falhar
        await fetchTodos();
        throw new Error('Erro ao atualizar tarefa');
      }

      // Buscar dados atualizados para garantir consistência
      await fetchTodos();
    } catch (err) {
      console.error('Erro ao atualizar tarefa:', err);
      throw err;
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      // Atualização otimista - remover da UI primeiro
      const previousGroups = todoGroups;
      setTodoGroups(prev => prev.map(group => ({
        ...group,
        todos: group.todos?.filter(todo => todo.id !== id) || []
      })).filter(group => group.todos && group.todos.length > 0));

      const response = await fetch(`${API_BASE_URL}/todo/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        // Reverter mudanças se falhar
        setTodoGroups(previousGroups);
        throw new Error('Erro ao deletar tarefa');
      }

      // Buscar dados atualizados para garantir consistência
      await fetchTodos();
    } catch (err) {
      console.error('Erro ao deletar tarefa:', err);
      throw err;
    }
  };

  const deleteGroup = async (id: string) => {
    try {
      // Atualização otimista - remover da UI primeiro
      const previousGroups = todoGroups;
      setTodoGroups(prev => prev.filter(group => group.id !== id));

      const response = await fetch(`${API_BASE_URL}/todo/group/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        // Reverter mudanças se falhar
        setTodoGroups(previousGroups);
        throw new Error('Erro ao deletar grupo');
      }

      // Buscar dados atualizados para garantir consistência
      await fetchTodos();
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
      setTodoGroups(prev => [newGroup, ...prev]);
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

      // Buscar o grupo recém-criado e adicionar otimisticamente
      if (result.todoGroupId) {
        await fetchTodos();
      }

      return result;
    } catch (err) {
      console.error('Erro ao gerar tarefas:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  return {
    todos,
    completedTodos,
    todoGroups,
    completedGroups,
    loading,
    error,
    apiAvailable,
    fetchTodos,
    checkApiHealth,
    updateTodo,
    deleteTodo,
    deleteGroup,
    addNewGroup,
    generateSmartTodos
  };
}