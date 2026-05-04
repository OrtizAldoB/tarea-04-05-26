export class CreatePaymentDto {
  tramiteId: string;
  amount: number;
  date: string;
  description?: string;
}
