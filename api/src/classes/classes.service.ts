import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomBytes } from 'crypto';
import { ClassRoom, ClassDocument } from './schemas/class.schema';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { UsersService } from '../users/users.service';
import { Role } from '../users/role.enum';

@Injectable()
export class ClassesService {
  constructor(@InjectModel(ClassRoom.name) private classModel: Model<ClassDocument>, private users: UsersService) {}

  create(dto: CreateClassDto, teacherId: string) {
    return this.classModel.create({ name: dto.name, description: dto.description, teacherId, code: randomBytes(4).toString('hex').toUpperCase() });
  }

  findMine(teacherId: string) {
    return this.classModel.find({ teacherId });
  }

  async update(id: string, teacherId: string, dto: UpdateClassDto) {
    const item = await this.classModel.findOneAndUpdate({ _id: id, teacherId }, dto, { new: true });
    if (!item) throw new NotFoundException('Classe introuvable');
    return item;
  }

  async invite(id: string, teacherId: string, email: string) {
    const item = await this.classModel.findOne({ _id: id, teacherId });
    if (!item) throw new NotFoundException('Classe introuvable');
    const user = await this.users.findByEmail(email);
    if (!user || user.role !== Role.APPRENANT) throw new NotFoundException('Apprenant introuvable');
    if (item.memberIds.includes(user.id)) throw new ConflictException('Cet apprenant est déjà inscrit');
    if (item.invitations.some((entry) => entry.userId === user.id && entry.status === 'EN_ATTENTE')) throw new ConflictException('Une invitation est déjà en attente');
    item.invitations.push({ userId: user.id, email: user.email, status: 'EN_ATTENTE' });
    await item.save();
    return { classId: item.id, email: user.email, status: 'EN_ATTENTE' };
  }

  myInvitations(userId: string) {
    return this.classModel.find({ 'invitations.userId': userId }, { name: 1, code: 1, invitations: { $elemMatch: { userId } } });
  }

  async answer(classId: string, userId: string, accept: boolean) {
    const item = await this.classModel.findOne({ _id: classId, 'invitations.userId': userId, 'invitations.status': 'EN_ATTENTE' });
    if (!item) throw new NotFoundException('Invitation en attente introuvable');
    const invitation = item.invitations.find((entry) => entry.userId === userId && entry.status === 'EN_ATTENTE');
    if (!invitation) throw new NotFoundException('Invitation introuvable');
    invitation.status = accept ? 'ACCEPTEE' : 'REFUSEE';
    if (accept && !item.memberIds.includes(userId)) item.memberIds.push(userId);
    await item.save();
    return { classId: item.id, status: invitation.status };
  }

  async members(id: string, teacherId: string) {
    const item = await this.classModel.findOne({ _id: id, teacherId });
    if (!item) throw new NotFoundException('Classe introuvable');
    return { members: await Promise.all(item.memberIds.map((userId) => this.users.findById(userId))), invitations: item.invitations };
  }

  async getForTeacher(id: string, teacherId: string) {
    const item = await this.classModel.findOne({ _id: id, teacherId });
    if (!item) throw new NotFoundException('Classe introuvable');
    return item;
  }

  async requireMember(id: string, userId: string) {
    const item = await this.classModel.findById(id);
    if (!item) throw new NotFoundException('Classe introuvable');
    if (!item.memberIds.includes(userId)) throw new ForbiddenException('Vous ne faites pas partie de cette classe');
    return item;
  }
}
