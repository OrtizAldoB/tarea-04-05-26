import { DataSource } from 'typeorm';
import { User } from './src/users/user.entity';
import { Company } from './src/companies/company.entity';
import { Tramite } from './src/tramites/tramite.entity';
import { Payment } from './src/payments/payment.entity';

export default new DataSource({
  type: 'sqlite',
  database: 'sgte.db',
  synchronize: true,
  logging: false,
  entities: [User, Company, Tramite, Payment]
});
