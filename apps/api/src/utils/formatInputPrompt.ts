export interface TodoItem {
  title: string;
  description?: string;
  priority: number;
  deadline?: string;
  tags?: string;
}

export interface FormattedPromptResponse {
  prompt: string;
  systemMessage: string;
}

/**
 * Formata o input do usuário em um prompt estruturado para o LLM
 * gerar uma lista de tarefas (todos) bem formatada
 */
export function formatInputPrompt(userInput: string): FormattedPromptResponse {
  const systemMessage = `Você é um assistente especializado em organização e produtividade. Sua tarefa é analisar a entrada do usuário e criar uma lista estruturada de tarefas (todos) baseada no que foi solicitado.

REGRAS IMPORTANTES:
1. Retorne APENAS um JSON válido, sem texto adicional
2. Cada tarefa deve ter os campos: title (obrigatório), description (opcional de forma resumida), priority (de 1 a 5 analise a prioridade de acordo com o contexto), deadline (formato ISO se mencionado), tags (string separada por vírgula), complexity (simple, moderate, complex analisando a complexidade da tarefa)
3. Se não houver deadline ou algo que mencione a data específica mencionada, não inclua o campo deadline
4. Priority: 1 = baixa, 3 = média, 5 = alta
5. Tags devem ser palavras-chave relevantes separadas por vírgula
6. Seja específico e prático nas tarefas

FORMATO DE RESPOSTA:
{
  "todos": [
    {
      "title": "Título da tarefa",
      "description": "Descrição detalhada da tarefa opcional de forma resumida",
      "priority": 3,
      "deadline": "2025-12-31T23:59:59Z",
      "tags": "trabalho,urgente",
      "complexity": "moderate"
    }
  ]
}`;

  const prompt = `Analise a seguinte solicitação e crie uma lista de tarefas estruturada:

"${userInput}"

Baseado nesta entrada, gere uma lista de tarefas práticas e acionáveis que ajudem o usuário a alcançar seus objetivos. Considere:
- Quebrar tarefas grandes em subtarefas menores
- Definir prioridades baseadas na urgência e importância
- Sugerir prazos realistas quando apropriado
- Adicionar tags relevantes para categorização

Responda apenas com o JSON estruturado conforme o formato especificado.`;

  return {
    prompt,
    systemMessage
  };
}
