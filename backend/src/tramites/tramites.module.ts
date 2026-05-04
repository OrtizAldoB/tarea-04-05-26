import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TramitesService } from './tramites.service';
import { TramitesController } from './tramites.controller';
import { Tramite, TramiteSchema } from './tramite.entity';
import { CompaniesModule } from '../companies/companies.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Tramite.name, schema: TramiteSchema }]),
    CompaniesModule,
    UsersModule,
  ],
  providers: [TramitesService],
  controllers: [TramitesController],
  exports: [TramitesService],
})
export class TramitesModule {}
