import { NestFactory } from '@nestjs/core';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.enableCors({
    origin: ['http://localhost:4200'],
    credentials: true,
  });

  const usersService = app.get(UsersService);
  const adminEmail = 'admin@sgte.com';
  const existingAdmin = await usersService.findByEmail(adminEmail);
  if (!existingAdmin) {
    await usersService.create({
      email: adminEmail,
      name: 'Administrador',
      password: 'admin123',
      role: 'admin',
    });
    console.log('Admin user seeded:', adminEmail, 'password: admin123');
  }

  await app.listen(3000);
  console.log('SGTE backend listening on http://localhost:3000');
}
bootstrap();
