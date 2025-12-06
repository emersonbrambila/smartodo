export interface Todo {
  id: string;
  title: string;
  content?: string;
  isCompleted: boolean;
  priority: number; // 1-5
  complexity: 'SIMPLE' | 'MODERATE' | 'COMPLEX';
  tags?: string;
  aiOrigin: 'MANUAL' | 'AI_GENERATED';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
  groupId?: string | null;
}

export interface TodoGroup {
  id: string;
  title: string;
  prompt: string;
  createdAt: string;
  updatedAt: string;
  todos?: Todo[];
}

export interface GenerateSmartTodoRequest {
  prompt: string;
  apiKey: string;
}