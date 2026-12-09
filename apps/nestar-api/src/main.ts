import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { LoggingInterceptor } from './libs/interceptor/Logging.interceptor.js';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	app.useGlobalPipes(new ValidationPipe()); // Global Validation
	app.useGlobalInterceptors(new LoggingInterceptor()); // Interceptor - Logging jarayoni uchun
	await app.listen(process.env.PORT_API ?? 3001);
}
//@ts-ignore
await bootstrap();
