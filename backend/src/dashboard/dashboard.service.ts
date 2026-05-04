import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

@Injectable()
export class DashboardService {
  constructor(@InjectConnection() private connection: Connection) {}

  async getSummary() {
    const db = this.connection.db;
    const totalCompanies = await db.collection('companies').countDocuments();
    const totalTramites = await db.collection('tramites').countDocuments();
    const totalPayments = await db.collection('payments').countDocuments();
    const totalAmountResult = await db.collection('payments').aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]).toArray();
    const totalAmount = totalAmountResult[0]?.total || 0;

    return {
      companies: totalCompanies,
      tramites: totalTramites,
      payments: totalPayments,
      collected: totalAmount,
    };
  }

  async getChartData() {
    const db = this.connection.db;
    const byState = await db.collection('tramites').aggregate([
      { $group: { _id: '$estado', count: { $sum: 1 } } },
      { $project: { estado: '$_id', count: 1, _id: 0 } }
    ]).toArray();

    const paymentsOverTime = await db.collection('payments').aggregate([
      { $group: { _id: '$date', total: { $sum: '$amount' } } },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', total: 1, _id: 0 } }
    ]).toArray();

    return { byState, paymentsOverTime };
  }
}
