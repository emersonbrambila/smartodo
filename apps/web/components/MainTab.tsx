"use client";

import { GenerateTab } from "./GenerateTab";
import { TodoList } from "./TodoList";

export function MainTab() {
  return (
    <div className="space-y-8">
      <GenerateTab />
      <TodoList />
    </div>
  );
}