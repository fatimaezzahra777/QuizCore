import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClassesService } from '../classes/classes.service';
import { Quiz, QuizDocument } from './schemas/quiz.schema';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { QuestionDto, QuestionType } from './dto/question.dto';

@Injectable()
export class QuizzesService {
  constructor(@InjectModel(Quiz.name) private quizModel: Model<QuizDocument>, private classes: ClassesService) {}

  async create(classId: string, teacherId: string, dto: CreateQuizDto) {
    await this.classes.getForTeacher(classId, teacherId);
    return this.quizModel.create({ title: dto.title, description: dto.description, classId, teacherId, status: 'BROUILLON', questions: [] });
  }

  listMine(teacherId: string) { return this.quizModel.find({ teacherId }); }

  async addQuestion(id: string, teacherId: string, dto: QuestionDto) {
    const quiz = await this.getDraft(id, teacherId);
    this.validateQuestion(dto);
    quiz.questions.push(dto as never);
    await quiz.save();
    return quiz;
  }

  async updateQuestion(id: string, questionId: string, teacherId: string, dto: QuestionDto) {
    const quiz = await this.getDraft(id, teacherId);
    this.validateQuestion(dto);
    const question = quiz.questions.find((entry) => String(entry._id) === questionId);
    if (!question) throw new NotFoundException('Question introuvable');
    Object.assign(question, dto);
    await quiz.save();
    return quiz;
  }

  async removeQuestion(id: string, questionId: string, teacherId: string) {
    const quiz = await this.getDraft(id, teacherId);
    const question = quiz.questions.find((entry) => String(entry._id) === questionId);
    if (!question) throw new NotFoundException('Question introuvable');
    quiz.questions = quiz.questions.filter((entry) => String(entry._id) !== questionId);
    await quiz.save();
    return quiz;
  }

  async publish(id: string, teacherId: string) {
    const quiz = await this.getDraft(id, teacherId);
    if (quiz.questions.length === 0) throw new BadRequestException('Ajoutez au moins une question avant publication');
    quiz.status = 'PUBLIE';
    await quiz.save();
    return quiz;
  }

  async close(id: string, teacherId: string) {
    const quiz = await this.owned(id, teacherId);
    if (quiz.status !== 'PUBLIE') throw new ConflictException('Seul un quiz publié peut être clôturé');
    quiz.status = 'CLOTURE';
    await quiz.save();
    return quiz;
  }

  async listForLearner(classId: string, userId: string) {
    await this.classes.requireMember(classId, userId);
    const quizzes = await this.quizModel.find({ classId, status: 'PUBLIE' });
    return quizzes.map((quiz) => ({ id: quiz.id, title: quiz.title, description: quiz.description, questions: quiz.questions.map((question) => ({ id: String(question._id), type: question.type, statement: question.statement, points: question.points, choices: question.choices })) }));
  }

  async findPublished(id: string) {
    const quiz = await this.quizModel.findById(id);
    if (!quiz || quiz.status === 'BROUILLON') throw new NotFoundException('Quiz publié introuvable');
    return quiz;
  }

  async owned(id: string, teacherId: string) {
    const quiz = await this.quizModel.findOne({ _id: id, teacherId });
    if (!quiz) throw new NotFoundException('Quiz introuvable');
    return quiz;
  }

  private async getDraft(id: string, teacherId: string) {
    const quiz = await this.owned(id, teacherId);
    if (quiz.status !== 'BROUILLON') throw new ForbiddenException('Le contenu du quiz n’est plus modifiable');
    return quiz;
  }

  private validateQuestion(dto: QuestionDto) {
    if (dto.type === QuestionType.QCM) {
      const choices = dto.choices ?? [];
      const correct = dto.correctChoices ?? [];
      if (new Set(choices).size !== choices.length) throw new BadRequestException('Les propositions doivent être distinctes');
      if (new Set(correct).size !== correct.length) throw new BadRequestException('Les bonnes réponses doivent être distinctes');
      if (correct.some((value) => !choices.includes(value))) throw new BadRequestException('Une bonne réponse doit correspondre à une proposition');
      if (!dto.multiple && correct.length !== 1) throw new BadRequestException('Un QCM à choix unique doit avoir une seule bonne réponse');
    }
  }
}
