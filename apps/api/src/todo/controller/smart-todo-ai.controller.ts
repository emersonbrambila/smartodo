import { Controller, Post, Body, ValidationPipe, UsePipes, Get, Param, Delete, Put, Headers } from '@nestjs/common';
import { SmartTodoAiService } from '../service/smart-todo-ai.service';
import { GenerateSmartTodoDto, GenerateSmartTodoResponse } from '../dto/generate-smart-todo.dto';
import { TodoRepository } from '../repository/todo.repository';

@Controller('todo')
export class SmartTodoAiController {
    constructor(
        private readonly smartTodoAiService: SmartTodoAiService,
        private readonly todoRepository: TodoRepository
    ) { }

    @Post('generate')
    @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
    async generateSmartTodos(
        @Body() dto: GenerateSmartTodoDto,
        @Headers('authorization') authHeader?: string
    ): Promise<GenerateSmartTodoResponse> {
        // Extrair a API key do header Authorization (formato: "Bearer <api-key>")
        const apiKey = authHeader?.replace('Bearer ', '') || undefined;
        return this.smartTodoAiService.generateSmartTodos(dto, apiKey);
    }

    @Get('group/:id')
    async getTodoGroup(@Param('id') id: string) {
        const group = await this.todoRepository.findTodoGroupById(id);
        if (!group) {
            throw new Error('Grupo de todos não encontrado');
        }
        return group;
    }

    @Get('list')
    async listTodos() {
        const todos = await this.todoRepository.findAll();
        return {
            todos,
            total: todos.length,
            timestamp: new Date().toISOString()
        };
    }

    @Get('list/groups')
    async listTodoGroups() {
        const todoGroups = await this.todoRepository.findAllTodoGroups();
        return todoGroups;
    }

    @Get(':id')
    async getTodoById(@Param('id') id: string) {
        const todo = await this.todoRepository.findById(id);
        if (!todo) {
            return {
                error: 'Todo não encontrado',
                id
            };
        }
        return todo;
    }

    @Put(':id')
    async updateTodo(@Param('id') id: string, @Body() data: any) {
        const todo = await this.todoRepository.update(id, data);
        return todo;
    }

    @Delete(':id')
    async deleteTodo(@Param('id') id: string) {
        const todo = await this.todoRepository.delete(id);
        return { message: 'Todo deletado com sucesso', todo };
    }

    @Delete('group/:id')
    async deleteTodoGroup(@Param('id') id: string) {
        const group = await this.todoRepository.deleteTodoGroup(id);
        return { message: 'Grupo de todos deletado com sucesso', group };
    }

    @Get('health')
    healthCheck() {
        return {
            status: 'ok',
            service: 'todo',
            timestamp: new Date().toISOString()
        };
    }
}
