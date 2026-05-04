import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Company } from '../companies/company.entity';
import { User } from '../users/user.entity';
import { TramiteState } from './state.enum';

export type TramiteDocument = Tramite & Document;

@Schema()
export class Tramite {
  @Prop({ type: Types.ObjectId, ref: Company.name, required: true })
  company: Company;

  @Prop({ required: true })
  estado: TramiteState;

  @Prop({ required: true })
  fecha: string;

  @Prop({ required: true })
  monto: number;

  @Prop({ type: Types.ObjectId, ref: User.name })
  createdBy: User;
}

export const TramiteSchema = SchemaFactory.createForClass(Tramite);
