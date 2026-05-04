import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Company, CompanyDocument } from './company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectModel(Company.name) private companyModel: Model<CompanyDocument>,
  ) {}

  create(dto: CreateCompanyDto) {
    const createdCompany = new this.companyModel(dto);
    return createdCompany.save();
  }

  findAll() {
    return this.companyModel.find().exec();
  }

  async findOne(id: string) {
    const company = await this.companyModel.findById(id).exec();
    if (!company) throw new NotFoundException('Empresa no encontrada');
    return company;
  }

  async update(id: string, dto: UpdateCompanyDto) {
    const updatedCompany = await this.companyModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!updatedCompany) throw new NotFoundException('Empresa no encontrada');
    return updatedCompany;
  }

  async remove(id: string) {
    const result = await this.companyModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Empresa no encontrada');
  }
}
