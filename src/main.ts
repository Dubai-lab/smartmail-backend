import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend integration
  app.enableCors({
    origin: true, // Allow all origins for testing
    credentials: true,
  });

  // Stripe webhook requires raw body for signature verification
  app.use('/payments/webhook', bodyParser.raw({ type: '*/*' }));
  // Use json parser for all other routes
  app.use(bodyParser.json());

  await app.listen(process.env.PORT ?? 5000);
}
void bootstrap();
