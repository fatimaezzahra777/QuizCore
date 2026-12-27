import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ClassDocument = HydratedDocument<ClassRoom>;

@Schema({ timestamps: true })
export class ClassRoom {
  @Prop({ required: true }) name: string;
  @Prop() description: string;
  @Prop({ required: true, unique: true, uppercase: true, trim: true }) code: string;
  @Prop({ required: true }) teacherId: string;
  @Prop({ type: [{ userId: String, email: String, status: String }], default: [] }) invitations: { userId: string; email: string; status: string }[];
  @Prop({ type: [String], default: [] }) memberIds: string[];
}

export const ClassSchema = SchemaFactory.createForClass(ClassRoom);
ClassSchema.index({ teacherId: 1 });
