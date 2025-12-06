import { Test, TestingModule } from '@nestjs/testing';
import { SmartTodoAiController } from './smart-todo-ai.controller';

describe('SmartTodoAiController', () => {
  let controller: SmartTodoAiController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SmartTodoAiController],
    }).compile();

    controller = module.get<SmartTodoAiController>(SmartTodoAiController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
