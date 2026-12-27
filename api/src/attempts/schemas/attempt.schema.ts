import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type AttemptDocument = HydratedDocument<Attempt>;

@Schema({ _id: false })
export class AttemptAnswer {
  @Prop({ required: true }) questionId: string;
  @Prop({ type: [String], default: [] }) selectedChoices: string[];
  @Prop() text: string;
  @Prop() points: number;
  @Prop() comment: string;
  @Prop({ required: true, default: false }) graded: boolean;
}
export const AttemptAnswerSchema = SchemaFactory.createForClass(AttemptAnswer);

@Schema({ timestamps: true })
export class Attempt {
  @Prop({ required: true }) quizId: string;
  @Prop({ required: true }) classId: string;
  @Prop({ required: true }) teacherId: string;
  @Prop({ required: true }) learnerId: string;
  @Prop({ type: [AttemptAnswerSchema], required: true }) answers: AttemptAnswer[];
  @Prop({ required: true, enum: ['EN_ATTENTE', 'FINALISEE'], default: 'EN_ATTENTE' }) status: string;
  @Prop() totalPoints: number;
  @Prop() maxPoints: number;
  @Prop() percentage: number;
}
export const AttemptSchema = SchemaFactory.createForClass(Attempt);
AttemptSchema.index({ quizId: 1, learnerId: 1 }, { unique: true });
