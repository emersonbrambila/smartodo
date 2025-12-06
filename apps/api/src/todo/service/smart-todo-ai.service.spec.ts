import { Test, TestingModule } from '@nestjs/testing';
import { SmartTodoAiService } from './smart-todo-ai.service';

describe('SmartTodoAiService', () => {
  let service: SmartTodoAiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SmartTodoAiService],
    }).compile();

    service = module.get<SmartTodoAiService>(SmartTodoAiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
