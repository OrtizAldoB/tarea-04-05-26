import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CompaniesModule } from './companies/companies.module';
import { TramitesModule } from './tramites/tramites.module';
import { PaymentsModule } from './payments/payments.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/sgte'),
    AuthModule,
    UsersModule,
    CompaniesModule,
    TramitesModule,
    PaymentsModule,
    DashboardModule,
  ],
})
export class AppModule {}
