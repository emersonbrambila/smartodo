"use client";

import { useState, useEffect } from 'react';
import { Card, CardBody, Input, Button, Divider } from '@heroui/react';
import { useSettings } from '../hooks/useSettings';
import { toast } from '@/hooks/useToast';

export function SettingsTab() {
  const { apiKey, saveApiKey, clearApiKey } = useSettings();
  const [tempApiKey, setTempApiKey] = useState(apiKey);
  const [showApiKey, setShowApiKey] = useState(false);

  // Atualizar tempApiKey quando apiKey carregar do localStorage
  useEffect(() => {
    setTempApiKey(apiKey);
  }, [apiKey]);

  const handleSave = () => {
    saveApiKey(tempApiKey);
    toast('API Key salva com sucesso!', '', 'success');
  };

  const handleClear = () => {
    if (confirm('Tem certeza que deseja remover a API Key?')) {
      clearApiKey();
      setTempApiKey('');
      toast('API Key removida com sucesso!', '', 'success');
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white shadow-lg">
        <CardBody className="p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Configurações
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                API Key da IA
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Configure sua API Key do Hugging Face para usar as funcionalidades de IA.
              </p>

              <div className="space-y-4">
                <Input
                  label="API Key"
                  placeholder="Insira sua API Key do Hugging Face"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  type={showApiKey ? 'text' : 'password'}
                  classNames={{
                    input: "text-gray-800",
                    label: "text-gray-700 font-medium",
                  }}
                  endContent={
                    <Button
                      variant="light"
                      size="sm"
                      onPress={() => setShowApiKey(!showApiKey)}
                    >
                      <i className={`lni ${showApiKey ? 'lni-eye-close' : 'lni-eye'}`}></i>
                    </Button>
                  }
                />

                <div className="flex space-x-3">
                  <Button
                    className='font-semibold bg-red-400 rounded-2xl hover:bg-red-500/100 focus:outline-none text-white cursor-pointer flex items-center justify-center space-x-2 font-semibold relative overflow-hidden'
                    onPress={handleSave}
                    disabled={!tempApiKey.trim()}
                  >
                    Salvar
                  </Button>

                  {apiKey && (
                    <Button
                      color="danger"
                      variant="light"
                      onPress={handleClear}
                    >
                      Limpar
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <Divider />

            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Como obter uma API Key
              </h3>
              <div className="text-sm text-gray-600 space-y-2">
                <p>1. Acesse <a href="https://huggingface.co" target="_blank" className="text-blue-600 hover:underline">huggingface.co</a></p>
                <p>2. Faça login ou crie uma conta</p>
                <p>3. Vá para Settings → Access Tokens</p>
                <p>4. Crie um novo token com permissões de leitura</p>
                <p>5. Cole o token no campo acima</p>
              </div>
            </div>

            {apiKey && (
              <Card className="bg-green-50 border border-green-200">
                <CardBody className="p-4">
                  <p className="text-green-800 text-sm flex items-center">
                    <i className="lni lni-checkmark-circle mr-2"></i>
                    API Key configurada com sucesso!
                  </p>
                </CardBody>
              </Card>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}