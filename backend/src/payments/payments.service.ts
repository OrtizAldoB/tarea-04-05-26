import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Payment, PaymentDocument } from './payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { TramitesService } from '../tramites/tramites.service';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private readonly tramitesService: TramitesService,
  ) {}

  async create(dto: CreatePaymentDto) {
    const tramite = await this.tramitesService.findOne(dto.tramiteId);
    const existingPayments = await this.paymentModel.find({ tramite: tramite._id }).exec();
    const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);
    if (totalPaid + dto.amount > tramite.monto) {
      throw new BadRequestException('El monto total de pagos excede el monto del trámite');
    }
    const paymentData = {
      tramite: tramite._id,
      amount: dto.amount,
      date: dto.date,
      description: dto.description,
    };
    const createdPayment = new this.paymentModel(paymentData);
    return createdPayment.save();
  }

  findAll() {
    return this.paymentModel.find().populate({
      path: 'tramite',
      populate: { path: 'company' }
    }).exec();
  }

  async findOne(id: string) {
    const payment = await this.paymentModel.findById(id).populate({
      path: 'tramite',
      populate: { path: 'company' }
    }).exec();
    if (!payment) throw new NotFoundException('Pago no encontrado');
    return payment;
  }
}
