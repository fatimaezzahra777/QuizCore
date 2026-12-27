import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type QuizDocument = HydratedDocument<Quiz>;

@Schema({ _id: true })
export class Question {
  _id: string;
  @Prop({ required: true, enum: ['QCM', 'EXPLAIN'] }) type: string;
  @Prop({ required: true }) statement: string;
  @Prop({ required: true, min: 1 }) points: number;
  @Prop({ type: [String], default: [] }) choices: string[];
  @Prop({ type: [String], default: [] }) correctChoices: string[];
  @Prop({ default: false }) multiple: boolean;
  @Prop() correctionInstructions: string;
}
export const QuestionSchema = SchemaFactory.createForClass(Question);

@Schema({ timestamps: true })
export class Quiz {
  @Prop({ required: true }) classId: string;
  @Prop({ required: true }) teacherId: string;
  @Prop({ required: true }) title: string;
  @Prop() description: string;
  @Prop({ required: true, enum: ['BROUILLON', 'PUBLIE', 'CLOTURE'], default: 'BROUILLON' }) status: string;
  @Prop({ type: [QuestionSchema], default: [] }) questions: Question[];
}
export const QuizSchema = SchemaFactory.createForClass(Quiz);
QuizSchema.index({ classId: 1, status: 1 });
