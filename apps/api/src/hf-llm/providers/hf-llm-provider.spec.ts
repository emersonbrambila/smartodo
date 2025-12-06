import { Test, TestingModule } from '@nestjs/testing';
import { HfLlmProvider } from './hf-llm-provider';

describe('HfLlmProvider', () => {
  let provider: HfLlmProvider;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HfLlmProvider],
    }).compile();

    provider = module.get<HfLlmProvider>(HfLlmProvider);
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });
});
