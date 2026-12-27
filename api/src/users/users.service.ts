import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { NotFoundException } from '@nestjs/common';
import { User, UserDocument } from './schemas/user.schema';
import { Role } from './role.enum';

@Injectable()
export class UsersService {
    constructor (@InjectModel(User.name) private userModel: Model<UserDocument>) {}

    async create(data: { name: string; email: string; passwordHash: string; role: Role }){
        try{
            return await this.userModel.create(data);
        } catch (e: any){
            if(e?.code === 11000) throw new ConflictException('cette email est deja utilise');
            throw e;
            
        }
    }

        findByEmail(email: string){
            return this.userModel.findOne({ email: email.toLowerCase().trim() });
        }

        async findById(id: string) {
            const user = await this.userModel.findById(id);
            if (!user) throw new NotFoundException('Utilisateur introuvable');
            return user;
        }
}