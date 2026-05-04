import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Tramite, TramiteDocument } from './tramite.entity';
import { CreateTramiteDto } from './dto/create-tramite.dto';
import { UpdateTramiteDto } from './dto/update-tramite.dto';
import { CompaniesService } from '../companies/companies.service';
import { UsersService } from '../users/users.service';
import { TramiteState } from './state.enum';

@Injectable()
export class TramitesService {
  constructor(
    @InjectModel(Tramite.name) private tramiteModel: Model<TramiteDocument>,
    private readonly companiesService: CompaniesService,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateTramiteDto) {
    const company = await this.companiesService.findOne(dto.companyId);
    const tramiteData: any = {
      company: company._id,
      estado: dto.estado as TramiteState,
      fecha: dto.fecha,
      monto: dto.monto,
    };

    if (dto.createdById) {
      const user = await this.usersService.findOne(dto.createdById);
      tramiteData.createdBy = (user as any)._id;
    }

    const createdTramite = new this.tramiteModel(tramiteData);
    return createdTramite.save();
  }

  findAll() {
    return this.tramiteModel.find().populate('company').populate('createdBy').exec();
  }

  async findOne(id: string) {
    const tramite = await this.tramiteModel.findById(id).populate('company').populate('createdBy').exec();
    if (!tramite) throw new NotFoundException('Trámite no encontrado');
    return tramite;
  }

  async update(id: string, dto: UpdateTramiteDto) {
    const updateData: any = {};
    if (dto.companyId) {
      const company = await this.companiesService.findOne(dto.companyId);
      updateData.company = company._id;
    }
    if (dto.estado) {
      if (!Object.values(TramiteState).includes(dto.estado as TramiteState)) {
        throw new BadRequestException('Estado inválido');
      }
      updateData.estado = dto.estado;
    }
    if (dto.fecha) updateData.fecha = dto.fecha;
    if (dto.monto !== undefined) updateData.monto = dto.monto;

    const updatedTramite = await this.tramiteModel.findByIdAndUpdate(id, updateData, { new: true }).populate('company').populate('createdBy').exec();
    if (!updatedTramite) throw new NotFoundException('Trámite no encontrado');
    return updatedTramite;
  }

  async remove(id: string) {
    const result = await this.tramiteModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Trámite no encontrado');
  }
}
