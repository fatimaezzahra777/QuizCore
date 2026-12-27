import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { Role } from '../users/role.enum';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { QuestionDto } from './dto/question.dto';
import { QuizzesService } from './quizzes.service';
type AuthRequest = Request & { user: { sub: string } };

@ApiTags('quizzes') @ApiBearerAuth() @UseGuards(AuthGuard, RolesGuard) @Controller()
export class QuizzesController {
  constructor(private quizzes: QuizzesService) {}

  @Post('classes/:classId/quizzes') @Roles(Role.FORMATEUR)
  create(@Param('classId') classId: string, @Body() dto: CreateQuizDto, @Req() req: AuthRequest) { return this.quizzes.create(classId, req.user.sub, dto); }

  @Get('quizzes/mine') @Roles(Role.FORMATEUR)
  mine(@Req() req: AuthRequest) { return this.quizzes.listMine(req.user.sub); }

  @Post('quizzes/:id/questions') @Roles(Role.FORMATEUR)
  addQuestion(@Param('id') id: string, @Body() dto: QuestionDto, @Req() req: AuthRequest) { return this.quizzes.addQuestion(id, req.user.sub, dto); }

  @Patch('quizzes/:id/questions/:questionId') @Roles(Role.FORMATEUR)
  updateQuestion(@Param('id') id: string, @Param('questionId') questionId: string, @Body() dto: QuestionDto, @Req() req: AuthRequest) { return this.quizzes.updateQuestion(id, questionId, req.user.sub, dto); }

  @Delete('quizzes/:id/questions/:questionId') @Roles(Role.FORMATEUR)
  removeQuestion(@Param('id') id: string, @Param('questionId') questionId: string, @Req() req: AuthRequest) { return this.quizzes.removeQuestion(id, questionId, req.user.sub); }

  @Post('quizzes/:id/publish') @Roles(Role.FORMATEUR)
  publish(@Param('id') id: string, @Req() req: AuthRequest) { return this.quizzes.publish(id, req.user.sub); }

  @Post('quizzes/:id/close') @Roles(Role.FORMATEUR)
  close(@Param('id') id: string, @Req() req: AuthRequest) { return this.quizzes.close(id, req.user.sub); }

  @Get('classes/:classId/quizzes') @Roles(Role.APPRENANT)
  forLearner(@Param('classId') classId: string, @Req() req: AuthRequest) { return this.quizzes.listForLearner(classId, req.user.sub); }
}
