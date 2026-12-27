import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClassesService } from '../classes/classes.service';
import { QuizzesService } from '../quizzes/quizzes.service';
import { Attempt, AttemptDocument } from './schemas/attempt.schema';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { GradeAnswerDto } from './dto/grade-answer.dto';

@Injectable()
export class AttemptsService {
  constructor(@InjectModel(Attempt.name) private attemptModel: Model<AttemptDocument>, private quizzes: QuizzesService, private classes: ClassesService) {}

  async submit(quizId: string, learnerId: string, dto: SubmitAttemptDto) {
    const quiz = await this.quizzes.findPublished(quizId);
    if (quiz.status !== 'PUBLIE') throw new ForbiddenException('Ce quiz n’accepte plus de réponses');
    await this.classes.requireMember(quiz.classId, learnerId);
    if (dto.answers.length !== quiz.questions.length || new Set(dto.answers.map((answer) => answer.questionId)).size !== dto.answers.length) throw new BadRequestException('Répondez une seule fois à chaque question');
    const answers = dto.answers.map((answer) => {
      const question = quiz.questions.find((entry) => String(entry._id) === answer.questionId);
      if (!question) throw new BadRequestException('Question invalide');
      if (question.type === 'EXPLAIN' && !answer.text?.trim()) throw new BadRequestException('Une réponse textuelle est requise');
      if (question.type === 'QCM' && answer.selectedChoices.some((choice) => !question.choices.includes(choice))) throw new BadRequestException('Proposition invalide');
      let points = 0;
      let graded = true;
      if (question.type === 'EXPLAIN') graded = false;
      else {
        const selected = [...answer.selectedChoices].sort();
        const correct = [...question.correctChoices].sort();
        points = selected.length === correct.length && selected.every((choice, index) => choice === correct[index]) ? question.points : 0;
      }
      return { questionId: answer.questionId, selectedChoices: question.type === 'QCM' ? answer.selectedChoices : [], text: answer.text, points, graded };
    });
    try {
      return await this.attemptModel.create({ quizId, classId: quiz.classId, teacherId: quiz.teacherId, learnerId, answers, status: answers.some((answer) => !answer.graded) ? 'EN_ATTENTE' : 'FINALISEE', ...(answers.every((answer) => answer.graded) ? this.result(answers, quiz.questions) : {}) });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw new ConflictException('Une tentative existe déjà pour ce quiz');
      throw error;
    }
  }

  async myResults(learnerId: string) {
    return this.attemptModel.find({ learnerId, status: 'FINALISEE' });
  }

  async forTeacher(teacherId: string) {
    return this.attemptModel.find({ teacherId });
  }

  async grade(attemptId: string, questionId: string, teacherId: string, dto: GradeAnswerDto) {
    const attempt = await this.attemptModel.findOne({ _id: attemptId, teacherId });
    if (!attempt) throw new NotFoundException('Tentative introuvable');
    if (attempt.status === 'FINALISEE') throw new ConflictException('Cette tentative est déjà finalisée');
    const quiz = await this.quizzes.owned(attempt.quizId, teacherId);
    const question = quiz.questions.find((item) => String(item._id) === questionId);
    if (!question || question.type !== 'EXPLAIN') throw new NotFoundException('Question Explain introuvable');
    if (dto.points > question.points) throw new BadRequestException('La note dépasse le barème');
    const answer = attempt.answers.find((item) => item.questionId === questionId);
    if (!answer) throw new NotFoundException('Réponse introuvable');
    answer.points = dto.points;
    answer.comment = dto.comment ?? '';
    answer.graded = true;
    if (attempt.answers.every((item) => item.graded)) {
      Object.assign(attempt, this.result(attempt.answers, quiz.questions));
      attempt.status = 'FINALISEE';
    }
    await attempt.save();
    return attempt;
  }

  async resultForLearner(attemptId: string, learnerId: string) {
    const attempt = await this.attemptModel.findOne({ _id: attemptId, learnerId, status: 'FINALISEE' });
    if (!attempt) throw new NotFoundException('Résultat finalisé introuvable');
    return attempt;
  }

  private result(answers: { questionId: string; points?: number }[], questions: { _id: string; points: number }[]) {
    const totalPoints = answers.reduce((sum, answer) => sum + (answer.points ?? 0), 0);
    const maxPoints = questions.reduce((sum, question) => sum + question.points, 0);
    return { totalPoints, maxPoints, percentage: Math.round((totalPoints / maxPoints) * 10000) / 100 };
  }
}
