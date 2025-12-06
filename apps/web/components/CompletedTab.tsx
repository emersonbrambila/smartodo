"use client";

import { Card, CardBody, Checkbox, Button, Chip, Badge, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from '@heroui/react';
import { useTodos } from '../contexts/TodoContext';
import { Todo, TodoGroup } from '../types/todo';
import React, { useState, useEffect, useMemo } from 'react';
import { Trash3Bulk } from '@lineiconshq/free-icons';
import Lineicons from '@lineiconshq/react-lineicons';

export function CompletedTab() {
  const { completedGroups, updateTodo, deleteTodo, deleteGroup, loading } = useTodos();
  const [selectedGroup, setSelectedGroup] = useState<TodoGroup | null>(null);
  const {isOpen, onOpen, onOpenChange} = useDisclosure();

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

  useEffect(() => {
    if (selectedGroup && isOpen) {
      const updatedGroup = completedGroups.find(g => g.id === selectedGroup.id);
      if (updatedGroup) {
        setSelectedGroup(updatedGroup);
      } else {
        onOpenChange();
        setSelectedGroup(null);
      }
    }
  }, [completedGroups, isOpen]);

  const sortedTodos = useMemo(() => {
    if (!selectedGroup?.todos) return [];
    return [...selectedGroup.todos].sort((a, b) => b.priority - a.priority);
  }, [selectedGroup?.todos]);

  if (completedGroups.length === 0) {
    return (
      <div className="text-center py-12">
        <i className="lni lni-checkmark-circle text-gray-400 text-5xl mb-4"></i>
        <p className="text-gray-500 text-lg font-medium">Nenhum grupo concluído ainda</p>
        <p className="text-gray-400 text-sm mt-1">
          Complete todas as tarefas de um grupo para vê-lo aqui
        </p>
      </div>
    );
  }

  return (
    <>
      <Card className="bg-transparent shadow-none border-0">
        <CardBody>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Grupos Concluídos ({completedGroups.length})
            </h2>
            <p className="text-gray-600 mt-1">
              Grupos onde todas as tarefas foram completadas
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedGroups.map((group) => {
              const totalTodos = group.todos?.length || 0;
              
              return (
                <Card 
                  key={group.id} 
                  className="bg-gradient-to-br from-green-50 to-green-100 hover:shadow-lg transition-all duration-300 cursor-pointer border-2 border-green-200 rounded-2xl"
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
                            <i className="lni lni-checkmark mr-1 text-green-600"></i>
                            {totalTodos}/{totalTodos}
                          </span>
                          <Badge 
                            color="success"
                            variant="flat"
                            size="sm"
                          >
                            100% ✓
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
                    
                    <div className="w-full bg-green-200 rounded-full h-2 mb-4">
                      <div 
                        className="h-2 rounded-full bg-green-500 transition-all duration-500"
                        style={{ width: '100%' }}
                      ></div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-green-200">
                      <span className="text-xs text-gray-500">
                        Concluído em {new Date(group.updatedAt || group.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                      <Chip size="sm" variant="dot" color="success">
                        {totalTodos} tarefas
                      </Chip>
                    </div>
                  </CardBody>
                </Card>
              );
            })}
          </div>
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
                  <h2 className="text-xl font-bold flex items-center">
                    <i className="lni lni-checkmark-circle text-green-600 mr-2"></i>
                    <span className="truncate max-w-md" title={selectedGroup?.title}>
                      {selectedGroup?.title ? selectedGroup.title.charAt(0).toUpperCase() + selectedGroup.title.slice(1) : ''}
                    </span>
                  </h2>
                </div>
              </ModalHeader>
              <ModalBody className="max-h-[60vh] overflow-y-auto">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <div className="flex items-start space-x-2">
                    <i className="lni lni-information text-blue-600 mt-0.5"></i>
                    <div className="text-sm text-blue-800">
                      <strong>Dica:</strong> Desmarcar uma tarefa completada fará com que ela retorne automaticamente para a aba "Tarefas" e o grupo volte para ativo.
                    </div>
                  </div>
                </div>
                
                {sortedTodos.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Nenhuma tarefa neste grupo</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedTodos.map((todo) => (
                      <div 
                        key={todo.id} 
                        className="p-4 border rounded-lg bg-green-50 border-green-200"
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
                                <h4 className="font-semibold text-gray-700 line-through">
                                  {todo.title}
                                </h4>
                              </div>
                              {todo.content && (
                                <p className="text-sm mt-1 text-gray-500 line-through">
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