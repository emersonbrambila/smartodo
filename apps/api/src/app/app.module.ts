import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './controller/app.controller';
import { AppService } from './service/app.service';
import { PrismaModule } from '../database/prisma.module';
import { SmartTodoAiModule } from '../todo/smart-todo-ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      expandVariables: true,
    }),
    PrismaModule,
    SmartTodoAiModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
