import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InferenceClient } from "@huggingface/inference";

@Injectable()
export class HfLlmProvider {
    private readonly fallbackApiToken: string;

    constructor(private configService: ConfigService) {
        this.fallbackApiToken = this.configService.get<string>('HF_API_TOKEN') || '';
    }

    async generateList(prompt: string, systemMessage?: string, apiKey?: string): Promise<string> {
        try {
            // Usar a API key fornecida ou fallback para a do .env
            const tokenToUse = apiKey || this.fallbackApiToken;
            
            if (!tokenToUse) {
                throw new HttpException(
                    'API Key do HuggingFace não fornecida. Configure no frontend ou no arquivo .env',
                    400
                );
            }

            const client = new InferenceClient(tokenToUse);
            
            const messages = [];
            
            if (systemMessage) {
                messages.push({
                    role: "system" as const,
                    content: systemMessage
                });
            }
            
            messages.push({
                role: "user" as const,
                content: prompt
            });

            const output = await client.chatCompletion({
                model: "deepseek-ai/DeepSeek-V3.2",
                messages: messages,
                max_tokens: 2000,
                temperature: 0.7
            });

            return output.choices?.[0]?.message?.content || '';
            
        } catch (error) {
            console.error('Erro no HuggingFace LLM:', error);
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new HttpException(
                `Erro ao gerar resposta LLM: ${errorMessage}`,
                500
            );
        }
    }
}
