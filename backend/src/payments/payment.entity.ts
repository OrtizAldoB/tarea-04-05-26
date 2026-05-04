import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Tramite } from '../tramites/tramite.entity';

export type PaymentDocument = Payment & Document;

@Schema()
export class Payment {
  @Prop({ type: Types.ObjectId, ref: Tramite.name, required: true })
  tramite: Tramite;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  date: string;

  @Prop()
  description: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
