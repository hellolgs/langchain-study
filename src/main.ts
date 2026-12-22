import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks(); //注册退出信号监听，只有这个方法执行，才会在ctrl+C退出时，触发onModuleDestroy回调。还有另外一个入口，代码中主动调用 await app.clone(),也会正常触发onModuleDestroy回调
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
