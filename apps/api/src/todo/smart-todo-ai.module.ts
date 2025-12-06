import { Module } from '@nestjs/common';
import { SmartTodoAiService } from './service/smart-todo-ai.service';
import { SmartTodoAiController } from './controller/smart-todo-ai.controller';
import { GenerateSmartTodoService } from './usecases/generate-smart-todo.service';
import { HfLlmModule } from '../hf-llm/hf-llm.module';
import { TodoRepository } from './repository/todo.repository';
import { PrismaModule } from '../database/prisma.module';

@Module({
    imports: [HfLlmModule, PrismaModule],
    providers: [SmartTodoAiService, GenerateSmartTodoService, TodoRepository],
    controllers: [SmartTodoAiController]
})

export class SmartTodoAiModule { }
