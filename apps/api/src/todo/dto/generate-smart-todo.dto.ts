import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export enum TodoPriorityLevel {
    LOW = 1,
    MEDIUM = 2,
    NORMAL = 3,
    HIGH = 4,
    URGENT = 5
}

export enum TodoComplexity {
    SIMPLE = 'SIMPLE',
    MODERATE = 'MODERATE',
    COMPLEX = 'COMPLEX'
}

export class GenerateSmartTodoDto {
    @IsString()
    @IsNotEmpty({ message: 'O prompt é obrigatório' })
    @MaxLength(1000, { message: 'O prompt deve ter no máximo 1000 caracteres' })
    prompt: string;
}

export interface SmartTodoItem {
    title: string;
    description?: string;
    priority: TodoPriorityLevel;
    deadline?: string;
    tags?: string;
    estimatedTime?: string;
    complexity?: TodoComplexity;
    aiOrigin: 'AI_GENERATED';
}

export interface GenerateSmartTodoResponse {
    todoGroupId: string;
}
