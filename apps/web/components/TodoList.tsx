"use client";

import { Card, CardBody, Checkbox, Button, Chip, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Badge, Spinner, useDisclosure } from '@heroui/react';
import React, { useState, useEffect, useMemo } from 'react';
import { useTodos } from '../contexts/TodoContext';
import { Todo, TodoGroup } from '../types/todo';
import { Trash3Bulk } from '@lineiconshq/free-icons';
import Lineicons from '@lineiconshq/react-lineicons';

export function TodoList() {
  const { todoGroups, updateTodo, deleteTodo, deleteGroup, loading } = useTodos();
  const [selectedGroup, setSelectedGroup] = useState<TodoGroup | null>(null);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const handleToggleComplete = async (todo: Todo) => {
    try {
      await updateTodo(todo.id, { isCompleted: !todo.isCompleted });
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar esta tarefa?')) {
      try {
        await deleteTodo(id);
      } catch (error) {
        console.error('Erro ao deletar tarefa:', error);
      }
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (confirm('Tem certeza que deseja deletar este grupo e todas as suas tarefas?')) {
      try {
        await deleteGroup(groupId);
        if (selectedGroup && selectedGroup.id === groupId) {
          onOpenChange();
        }
      } catch (error) {
        console.error('Erro ao deletar grupo:', error);
      }
    }
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 4) return 'danger';
    if (priority >= 3) return 'warning';
    return 'success';
  };

  const getPriorityLabel = (priority: number) => {
    if (priority >= 4) return 'Prioridade: Alta';
    if (priority >= 3) return 'Prioridade: Média';
    return 'Prioridade: Baixa';
  };

  const getComplexityColor = (complexity: Todo['complexity']) => {
    switch (complexity) {
      case 'COMPLEX': return 'bg-red-500';
      case 'MODERATE': return 'bg-yellow-500';
      case 'SIMPLE': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getComplexityLabel = (complexity: Todo['complexity']) => {
    switch (complexity) {
      case 'COMPLEX': return 'Complexo';
      case 'MODERATE': return 'Moderado';
      case 'SIMPLE': return 'Fácil';
      default: return complexity;
    }
  };

  const openGroupModal = (group: TodoGroup) => {
    setSelectedGroup(group);
    onOpen();
  };

  const getGroupProgress = (group: TodoGroup) => {
    if (!group.todos || group.todos.length === 0) return 0;
    const completed = group.todos.filter(todo => todo.isCompleted).length;
    return Math.round((completed / group.todos.length) * 100);
  };

  useEffect(() => {
    if (selectedGroup && isOpen) {
      const updatedGroup = todoGroups.find(g => g.id === selectedGroup.id);
      if (updatedGroup) {
        setSelectedGroup(updatedGroup);
      } else {
        onOpenChange();
        setSelectedGroup(null);
      }
    }
  }, [todoGroups, isOpen]);

  const sortedTodos = useMemo(() => {
    if (!selectedGroup?.todos) return [];
    return [...selectedGroup.todos].sort((a, b) => b.priority - a.priority);
  }, [selectedGroup?.todos]);

  if (loading && todoGroups.length === 0) {
    return (
      <Card className="bg-transparent shadow-none border-0">
        <CardBody className="flex items-center justify-center py-12">
          <Spinner size="lg" />
          <p className="ml-3 text-gray-600">Carregando tarefas...</p>
        </CardBody>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-transparent shadow-none border-0">
        <CardBody>
          {todoGroups.length === 0 ? (
            <div className="text-center py-12">
              <i className="lni lni-list text-gray-400 text-5xl mb-4"></i>
              <p className="text-gray-500 text-lg font-medium">Nenhum grupo de tarefas</p>
              <p className="text-gray-400 text-sm mt-1">
                Crie uma nova tarefa ou gere uma lista com IA
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {todoGroups.map((group) => {
                const progress = getGroupProgress(group);
                const totalTodos = group.todos?.length || 0;
                const completedTodos = group.todos?.filter(todo => todo.isCompleted).length || 0;

                return (
                  <Card
                    key={`${group.id}`}
                    className="bg-gradient-to-br from-white to-gray-50 hover:shadow-lg transition-all duration-300 cursor-pointer border-2 border-transparent rounded-2xl"
                    isPressable
                    onPress={() => openGroupModal(group)}
                  >
                    <CardBody className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800 text-lg line-clamp-2 mb-2">
                            {group.title.charAt(0).toUpperCase() + group.title.slice(1)}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center">
                              <i className="lni lni-checkmark mr-1"></i>
                              {completedTodos}/{totalTodos}
                            </span>
                            <Badge
                              color={progress === 100 ? 'success' : progress > 50 ? 'warning' : 'default'}
                              variant="flat"
                              size="sm"
                            >
                              {progress}%
                            </Badge>
                          </div>
                        </div>
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteGroup(group.id);
                          }}
                          className="cursor-pointer p-1 text-red-500 hover:text-red-700 transition-colors duration-200"
                        >
                          <Lineicons icon={Trash3Bulk} size={20} />
                        </span>
                      </div>

                      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${progress === 100 ? 'bg-green-500' : progress > 50 ? 'bg-yellow-500' : 'bg-blue-500'
                            }`}
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>

                      <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                        <span className="text-xs text-gray-400">
                          {new Date(group.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                        <Chip size="sm" variant="dot" color="primary">
                          {totalTodos} tarefas
                        </Chip>
                      </div>
                    </CardBody>
                  </Card>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>

      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        size="2xl"
        backdrop="blur"
        placement="center"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>
                <div>
                  <h2 className="text-xl font-bold truncate max-w-md" title={selectedGroup?.title}>
                    {selectedGroup?.title ? selectedGroup.title.charAt(0).toUpperCase() + selectedGroup.title.slice(1) : ''}
                  </h2>
                </div>
              </ModalHeader>
              <ModalBody className="max-h-[60vh] overflow-y-auto">
                {sortedTodos.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Nenhuma tarefa neste grupo</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedTodos.map((todo) => (
                      <div
                        key={todo.id}
                        className={`p-4 border rounded-lg ${todo.isCompleted
                          ? 'bg-green-50 border-green-200 opacity-75'
                          : 'bg-white border-gray-200'
                          }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1 mr-2">
                            <Checkbox
                              isSelected={todo.isCompleted}
                              onChange={() => handleToggleComplete(todo)}
                              color="success"
                              size="lg"
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className={`text-sm font-semibold ${todo.isCompleted ? 'text-gray-500 line-through' : 'text-gray-800'
                                  }`}>
                                  {todo.title}
                                </h4>
                              </div>
                              {todo.content && (
                                <p className={`text-xs mt-1 ${todo.isCompleted ? 'text-gray-400' : 'text-gray-600'
                                  }`}>
                                  {todo.content}
                                </p>
                              )}
                              <div className="flex items-center space-x-2 mt-2">
                                <Chip
                                  size="sm"
                                  color={getPriorityColor(todo.priority)}
                                  variant="solid"
                                  className="text-xs scale-90"
                                >
                                  {getPriorityLabel(todo.priority)}
                                </Chip>
                                {todo.tags && (
                                  <span className="text-xs text-gray-500">
                                    #{todo.tags.replace(/,/g, ' #')}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end space-y-2">
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded-md text-white font-medium text-[10px] ${getComplexityColor(todo.complexity)}`}
                            >
                              {getComplexityLabel(todo.complexity)}
                            </span>
                          </div>
                          <Button
                            color="danger"
                            variant="light"
                            size="sm"
                            isIconOnly
                            onPress={() => handleDelete(todo.id)}
                            className="ml-2"
                          >
                            <i className="lni lni-trash-can"></i>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="primary" variant="light" onPress={onClose}>
                  Fechar
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}