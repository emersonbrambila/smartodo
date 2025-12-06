import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import {
    GenerateSmartTodoDto,
    GenerateSmartTodoResponse,
    SmartTodoItem,
    TodoPriorityLevel,
    TodoComplexity
} from '../dto/generate-smart-todo.dto';

import { TodoRepository, CreateTodoData, CreateTodoGroupData } from '../repository/todo.repository';
import { GenerateTodoListUsecaseService } from '../../hf-llm/usecases/generate-todo-list-usecase.service';
import { GenerateTodoListResponse } from '../../hf-llm/dto/generate-todo-list.dto/generate-todo-list.dto';

@Injectable()
export class GenerateSmartTodoService {

    constructor(
        private readonly LLMService: GenerateTodoListUsecaseService,
        private readonly todoRepository: TodoRepository
    ) { }

    private readonly logger = new Logger(GenerateSmartTodoService.name);

    private validatePriority(priority: any): TodoPriorityLevel {
        const numPriority = Number(priority);
        if (isNaN(numPriority) || numPriority < 1 || numPriority > 5) {
            return TodoPriorityLevel.NORMAL;
        }
        return numPriority as TodoPriorityLevel;
    }

    private validateComplexity(complexity: any): TodoComplexity {
        if (!complexity) return TodoComplexity.SIMPLE;

        const normalizedComplexity = complexity.toString().toUpperCase();

        switch (normalizedComplexity) {
            case 'SIMPLE':
                return TodoComplexity.SIMPLE;
            case 'MODERATE':
                return TodoComplexity.MODERATE;
            case 'COMPLEX':
                return TodoComplexity.COMPLEX;
            default:
                return TodoComplexity.SIMPLE;
        }
    }

    private processAndValidateTodos(todos: any[]): SmartTodoItem[] {
        return todos.map((todo) => ({
            title: todo.title.trim(),
            description: todo.description?.trim(),
            priority: this.validatePriority(todo.priority),
            deadline: todo.deadline,
            tags: todo.tags?.trim() ?? '',
            estimatedTime: todo.estimatedTime,
            complexity: this.validateComplexity(todo.complexity),
            aiOrigin: 'AI_GENERATED' as const
        }));
    }

    private async generateTodosWithAI(dto: GenerateSmartTodoDto, apiKey?: string): Promise<GenerateTodoListResponse> {

        try {

            const response = await this.LLMService.execute(dto, apiKey);

            return response;

        } catch (error) {
            this.logger.error(`Erro ao gerar todos com LLM: ${(error as any).message}`, (error as any).stack);
            throw new HttpException(
                'Erro ao gerar todos com LLM',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    async execute(dto: GenerateSmartTodoDto, apiKey?: string): Promise<GenerateSmartTodoResponse> {
        try {
            this.logger.log(`Iniciando geração de smart todos para: "${dto.prompt}"`);

            // Chamar o LLM para gerar os todos
            const generatedTodos = await this.generateTodosWithAI(dto, apiKey);

            // Processar e validar todos gerados
            const processedTodos = this.processAndValidateTodos(generatedTodos.todos);

            // Criar grupo de todos
            const groupData: CreateTodoGroupData = {
                title: dto.prompt,
                prompt: dto.prompt
            };

            // Converter para formato do banco
            const todosToSave: CreateTodoData[] = processedTodos.map(todo => ({
                title: todo.title,
                content: todo.description,
                priority: todo.priority,
                deadline: todo.deadline ? new Date(todo.deadline) : undefined,
                tags: todo.tags,
                aiOrigin: 'AI_GENERATED' as const,
                complexity: todo.complexity,
            }));

            // Criar grupo com todos relacionados
            const savedGroup = await this.todoRepository.createTodoGroupWithTodos(groupData, todosToSave);
            this.logger.log(`Grupo de todos criado com ID: ${savedGroup.id} contendo ${todosToSave.length} todos`);

            return {
                todoGroupId: savedGroup.id // Retorna apenas o ID do grupo
            };

        } catch (error) {
            this.logger.error(`Erro ao gerar smart todos: ${(error as any).message}`, (error as any).stack);

            if (error instanceof HttpException) {
                throw error;
            }

            throw new HttpException(
                'Erro interno ao processar geração de smart todos',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
}
