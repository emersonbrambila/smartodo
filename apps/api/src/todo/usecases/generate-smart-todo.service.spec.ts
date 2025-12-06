import { Test, TestingModule } from '@nestjs/testing';
import { GenerateSmartTodoService } from './generate-smart-todo.service';

describe('GenerateSmartTodoService', () => {
  let service: GenerateSmartTodoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GenerateSmartTodoService],
    }).compile();

    service = module.get<GenerateSmartTodoService>(GenerateSmartTodoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
