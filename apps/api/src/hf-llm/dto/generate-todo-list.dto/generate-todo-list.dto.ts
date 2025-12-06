import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class GenerateTodoListDto {
  @IsString()
  @IsNotEmpty({ message: 'O prompt é obrigatório' })
  @MaxLength(1000, { message: 'O prompt deve ter no máximo 1000 caracteres' })
  prompt: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'O contexto deve ter no máximo 500 caracteres' })
  context?: string;
}

export interface TodoItemResponse {
  title: string;
  description?: string;
  priority: number;
  deadline?: string;
  tags?: string;
}

export interface GenerateTodoListResponse {
  todos: TodoItemResponse[];
  originalPrompt: string;
}
