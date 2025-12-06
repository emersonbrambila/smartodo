import { Module } from '@nestjs/common';
import { HfLlmProvider } from './providers/hf-llm-provider';
import { GenerateTodoListUsecaseService } from './usecases/generate-todo-list-usecase.service';

@Module({
    providers: [HfLlmProvider, GenerateTodoListUsecaseService],
    exports: [GenerateTodoListUsecaseService],
})
export class HfLlmModule { }