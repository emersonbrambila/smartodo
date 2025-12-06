import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from './generated/prisma/client';
import * as path from 'path';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {

    constructor(config: ConfigService) {
        const databaseUrl = config.get<string>('DATABASE_URL');
        let resolvedUrl = databaseUrl;

        if (databaseUrl?.startsWith('file:./')) {
            const relativePath = databaseUrl.replace('file:./', '');
            const projectRoot = path.resolve(__dirname, '../../../../');
            const absolutePath = path.resolve(projectRoot, relativePath);
            resolvedUrl = `file:${absolutePath}`;
        }

        super({
            adapter: new PrismaBetterSqlite3({
                url: resolvedUrl
            }),
        });
    }

    async onModuleInit() {
        await this.$connect();
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
