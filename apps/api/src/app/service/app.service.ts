import { Injectable } from '@nestjs/common';
import { HttpStatus } from '@nestjs/common';

@Injectable()
export class AppService {
  health() {
    return { statusCode: HttpStatus.OK };
  }
}
