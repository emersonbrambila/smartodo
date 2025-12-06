import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { HfLlmProvider } from '../providers/hf-llm-provider';
import { formatInputPrompt } from '../../utils/formatInputPrompt';
import { GenerateTodoListDto, GenerateTodoListResponse, TodoItemResponse } from '../dto/generate-todo-list.dto/generate-todo-list.dto';

@Injectable()
export class GenerateTodoListUsecaseService {
  private readonly logger = new Logger(GenerateTodoListUsecaseService.name);

  constructor(private readonly hfLlmProvider: HfLlmProvider) { }

  async execute(dto: GenerateTodoListDto, apiKey?: string): Promise<GenerateTodoListResponse> {
    try {
      this.logger.log(`Iniciando geração de todos para prompt: "${dto.prompt}"`);

      // Formatar o prompt para o LLM
      const formattedPrompt = formatInputPrompt(dto.prompt);

      // Gerar resposta usando o HF LLM
      const llmResponse = await this.hfLlmProvider.generateList(
        formattedPrompt.prompt,
        formattedPrompt.systemMessage,
        apiKey
      );

      // Parse e validação da resposta
      const parsedResponse = this.parseAndValidateResponse(llmResponse);

      this.logger.log(`Todos gerados com sucesso: ${parsedResponse.todos.length} itens`);

      return {
        todos: parsedResponse.todos,
        originalPrompt: dto.prompt
      };

    } catch (error) {
      this.logger.error(`Erro ao gerar todos: ${(error as any).message}`, (error as any).stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Erro interno ao processar solicitação de geração de todos',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  private parseAndValidateResponse(llmResponse: string): { todos: TodoItemResponse[] } {
    try {
      // Remove possível texto extra e extrai apenas o JSON
      const jsonMatch = llmResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Resposta do LLM não contém JSON válido');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      if (!parsed.todos || !Array.isArray(parsed.todos)) {
        throw new Error('Estrutura de resposta inválida: todos deve ser um array');
      }

      // Validar cada todo
      const validatedTodos: TodoItemResponse[] = parsed.todos.map((todo: any, index: number) => {
        if (!todo.title || typeof todo.title !== 'string') {
          throw new Error(`Todo ${index + 1}: título é obrigatório e deve ser string`);
        }

        if (todo.priority && (typeof todo.priority !== 'number' || todo.priority < 1 || todo.priority > 5)) {
          throw new Error(`Todo ${index + 1}: prioridade deve ser um número entre 1 e 5`);
        }

        return {
          title: todo.title.trim(),
          description: todo.description?.trim() ?? '',
          priority: todo.priority ?? 0,
          deadline: todo.deadline ?? null,
          tags: todo.tags?.trim() ?? '',
          complexity: todo.complexity?.trim() || ''
        };
      });

      return { todos: validatedTodos };

    } catch (error) {
      this.logger.error(`Erro ao fazer parse da resposta LLM: ${(error as any).message}`);
      throw new HttpException(
        'Resposta do LLM está em formato inválido',
        HttpStatus.UNPROCESSABLE_ENTITY
      );
    }
  }
}
