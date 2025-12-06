"use client";

import { CompletedTab } from "@/components/CompletedTab";
import { MainTab } from "@/components/MainTab";
import { SettingsTab } from "@/components/SettingsTab";
import { useSettings } from "@/hooks/useSettings";
import { Card, CardBody } from "@heroui/card";
import { Tab, Tabs } from "@heroui/tabs";
import { AgendaOutlined, CheckCircle1Outlined, Gear1Outlined } from "@lineiconshq/free-icons";
import Lineicons from "@lineiconshq/react-lineicons";

export default function Home() {

  const { apiKey } = useSettings();

  return (
    <section>
      {!apiKey && (
        <Card className="bg-yellow-50 border border-yellow-200 mb-6 rounded-lg">
          <CardBody className="p-4">
            <p className="text-yellow-800 text-sm flex items-center">
              <i className="lni lni-warning mr-2"></i>
              Configure sua API Key na aba de Configurações para usar a funcionalidade de IA.
            </p>
          </CardBody>
        </Card>
      )}

      <header className="text-left mb-8">
        <div className="flex items-center mb-4">
          <img
            src="/avatar.jpg"
            alt="Avatar"
            className="w-12 h-12 rounded-full mr-3 border-3 border-red-400/100 object-cover"
          />
          <div className="flex flex-col">
            <span className="text-lg font-semibold text-foreground flex items-center">
              <span className="mr-2 text-2xl font-bold block">
                Olá, o que deseja fazer hoje? 👋
              </span>
            </span>
            <p className="text-foreground-600">
              Organize suas tarefas e gere listas inteligentes com inteligência artificial
            </p>
          </div>
        </div>
      </header>

      <Tabs
        fullWidth
        aria-label="Navegação principal"
        radius="full"
        color="primary"
        classNames={{
          tabList: "gap-6 w-full bg-white rounded-full backdrop-blur-sm shadow-md",
          cursor: "bg-red-400 z-0 absolute transition-all duration-300",
          tab: "h-full w-full justify-center",
          tabContent: "group-data-[selected=true]:text-[#ffffff] transition-colors duration-300 w-full px-6 py-2",
        }}
      >
        <Tab
          key="main"
          title={
            <div className="flex items-center justify-center space-x-2 w-full">
              <Lineicons icon={AgendaOutlined} size={20} />
              <span className="hidden sm:inline font-medium">Tarefas</span>
              <span className="sm:hidden font-medium">Início</span>
            </div>
          }
        >
          <div className="mt-3">
            <MainTab />
          </div>
        </Tab>

        <Tab
          key="completed"
          title={
            <div className="flex items-center justify-center space-x-2 w-full">
              <Lineicons icon={CheckCircle1Outlined} size={20} />
              <span className="hidden sm:inline font-medium">Concluídas</span>
              <span className="sm:hidden font-medium">Feitas</span>
            </div>
          }
        >
          <div className="mt-6">
            <CompletedTab />
          </div>
        </Tab>

        <Tab
          key="settings"
          title={
            <div className="flex items-center justify-center space-x-2 w-full">
              <Lineicons icon={Gear1Outlined} size={20} />
              <span className="hidden sm:inline font-medium">Configurações</span>
              <span className="sm:hidden font-medium">Config</span>
            </div>
          }
        >
          <div className="mt-6">
            <SettingsTab />
          </div>
        </Tab>
      </Tabs>
    </section>
  );
}
