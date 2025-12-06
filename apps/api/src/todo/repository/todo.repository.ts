import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { Todo, TodoGroup } from '../../database/generated/prisma/client';

export interface CreateTodoGroupData {
  title: string;
  prompt: string;
}

export interface CreateTodoData {
  title: string;
  content?: string;
  priority: number;
  deadline?: Date;
  tags?: string;
  aiOrigin: 'MANUAL' | 'AI_GENERATED';
  complexity?: 'SIMPLE' | 'MODERATE' | 'COMPLEX';
  groupId?: string;
}



@Injectable()
export class TodoRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateTodoData): Promise<Todo> {
    return this.prisma.todo.create({
      data: {
        title: data.title,
        content: data.content,
        priority: data.priority,
        deadline: data.deadline,
        tags: data.tags || '',
        aiOrigin: data.aiOrigin,
        status: 'PENDING',
        isCompleted: false,
        complexity: data.complexity || 'SIMPLE',
        groupId: data.groupId,
      },
    });
  }



  async findAll(): Promise<Todo[]> {
    return this.prisma.todo.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findById(id: string): Promise<Todo | null> {
    return this.prisma.todo.findUnique({
      where: { id },
    });
  }

  async update(id: string, data: Partial<CreateTodoData>): Promise<Todo> {
    return this.prisma.todo.update({
      where: { id },
      data: {
        ...data,
        aiOrigin: data.aiOrigin,
      },
    });
  }

  async delete(id: string): Promise<Todo> {
    return this.prisma.todo.delete({
      where: { id },
    });
  }

  async markAsCompleted(id: string): Promise<Todo> {
    return this.prisma.todo.update({
      where: { id },
      data: {
        isCompleted: true,
        status: 'COMPLETED',
      },
    });
  }

  async createTodoGroup(data: CreateTodoGroupData): Promise<TodoGroup> {
    return this.prisma.todoGroup.create({
      data: {
        title: data.title,
        prompt: data.prompt,
      },
      include: {
        todos: true,
      },
    });
  }

  async createTodoGroupWithTodos(
    groupData: CreateTodoGroupData,
    todosData: CreateTodoData[]
  ): Promise<TodoGroup> {
    return this.prisma.todoGroup.create({
      data: {
        title: groupData.title,
        prompt: groupData.prompt,
        todos: {
          create: todosData.map(todoData => ({
            title: todoData.title,
            content: todoData.content,
            priority: todoData.priority,
            deadline: todoData.deadline,
            tags: todoData.tags || '',
            complexity: todoData.complexity || 'SIMPLE',
            aiOrigin: todoData.aiOrigin,
            status: 'PENDING',
            isCompleted: false,
          })),
        },
      },
      include: {
        todos: true,
      },
    });
  }

  async findTodoGroupById(id: string): Promise<TodoGroup | null> {
    return this.prisma.todoGroup.findUnique({
      where: { id },
      include: {
        todos: true,
      },
    });
  }

  async createMultipleTodos(todosData: CreateTodoData[]): Promise<Todo[]> {
    const createdTodos: Todo[] = [];
    
    for (const todoData of todosData) {
      const todo = await this.create(todoData);
      createdTodos.push(todo);
    }
    
    return createdTodos;
  }

  async findAllTodoGroups(): Promise<TodoGroup[]> {
    return this.prisma.todoGroup.findMany({
      include: {
        todos: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async deleteTodoGroup(id: string): Promise<TodoGroup> {
    // Primeiro deletar todos os todos do grupo (cascade delete)
    await this.prisma.todo.deleteMany({
      where: { groupId: id },
    });

    // Depois deletar o grupo
    return this.prisma.todoGroup.delete({
      where: { id },
    });
  }
}