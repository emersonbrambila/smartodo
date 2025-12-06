import { Injectable, Logger } from '@nestjs/common';
import { GenerateSmartTodoService } from '../usecases/generate-smart-todo.service';
import { GenerateSmartTodoDto, GenerateSmartTodoResponse } from '../dto/generate-smart-todo.dto';

@Injectable()
export class SmartTodoAiService {
    private readonly logger = new Logger(SmartTodoAiService.name);

    constructor(
        private readonly generateSmartTodoUseCase: GenerateSmartTodoService
    ) {}

    async generateSmartTodos(dto: GenerateSmartTodoDto, apiKey?: string): Promise<GenerateSmartTodoResponse> {
        this.logger.log(`Recebida solicitação para gerar smart todos: "${dto.prompt}"`);
        
        try {
            const result = await this.generateSmartTodoUseCase.execute(dto, apiKey);
            
            this.logger.log(`Smart todos gerados com sucesso. Grupo criado com ID: ${result.todoGroupId}`);
            
            return result;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            const errorStack = error instanceof Error ? error.stack : undefined;

            this.logger.error(`Erro no serviço smart-todo-ai: ${errorMessage}`, errorStack);
            throw error;
        }
    }
}
