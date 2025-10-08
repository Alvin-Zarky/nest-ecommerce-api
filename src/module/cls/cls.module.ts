import { Global, Module } from '@nestjs/common';
import { ClsService } from './cls.service';
import { ClsModule as NestClsModule } from 'nestjs-cls';

@Global()
@Module({
  imports: [
    NestClsModule.forRoot({
      global: true,
      middleware: { mount: true },
    }),
  ],
  providers: [ClsService],
  exports: [ClsService],
})
export class ClsModule {}
