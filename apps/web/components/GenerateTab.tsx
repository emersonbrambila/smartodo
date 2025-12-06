"use client";

import { useState } from 'react';
import { Button, Card, CardBody, Textarea, Spinner } from '@heroui/react';
import { useTodos } from '../contexts/TodoContext';
import { useSettings } from '../hooks/useSettings';
import Lineicons from '@lineiconshq/react-lineicons';
import { PlusOutlined } from '@lineiconshq/free-icons';
import { toast } from '@/hooks/useToast';

export function GenerateTab() {
  const [prompt, setPrompt] = useState('');
  const { generateSmartTodos, loading } = useTodos();
  const { apiKey } = useSettings();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast('Campo obrigatório', 'Por favor, insira uma descrição para gerar tarefas.', 'warning');
      return;
    }

    if (!apiKey) {
      toast('Erro', 'Por favor, configure sua API Key na aba de Configurações para usar a funcionalidade de IA.', 'danger');
      return;
    }

    try {
      await generateSmartTodos({ prompt, apiKey });
      setPrompt('');
      toast('Sucesso', 'Tarefas geradas com sucesso!', 'success');
    } catch (error) {
      console.error('Erro ao gerar tarefas:', error);
      toast('Erro', 'Ocorreu um erro ao gerar tarefas. Por favor, tente novamente.', 'danger');
    }
  };

  return (
    <Card className="bg-transparent border-0 shadow-none">
      <CardBody>
        <div>
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Novas Tarefas
          </h2>
        </div>

        <div className="space-y-4">
          <Textarea
            placeholder="Descreva as tarefas que você gostaria de adicionar à sua lista..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            minRows={4}
            maxRows={8}
            className="w-full resize-none border-3 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            classNames={{
              input: "text-gray-800 bg-white p-3 focus:outline-none",
            }}
          />

          <Button
            onPress={handleGenerate}
            color="primary"
            size="lg"
            disabled={loading}
            className="w-full font-semibold bg-red-400 rounded-2xl hover:bg-red-500/100 focus:outline-none text-white cursor-pointer flex items-center justify-center space-x-2 font-semibold relative overflow-hidden"
          >
            {loading ? (
              <>
                <Spinner size="sm" color="white" />
                Gerando...
              </>
            ) : (
              <><Lineicons icon={PlusOutlined} size={30} /> Nova Tarefa</>
            )}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}