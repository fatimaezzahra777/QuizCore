import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { Role } from '../users/role.enum';
import { AttemptsService } from './attempts.service';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { GradeAnswerDto } from './dto/grade-answer.dto';
type AuthRequest = Request & { user: { sub: string } };

@ApiTags('attempts') @ApiBearerAuth() @UseGuards(AuthGuard, RolesGuard) @Controller()
export class AttemptsController {
  constructor(private attempts: AttemptsService) {}

  @Post('quizzes/:quizId/attempts') @Roles(Role.APPRENANT)
  submit(@Param('quizId') quizId: string, @Body() dto: SubmitAttemptDto, @Req() req: AuthRequest) { return this.attempts.submit(quizId, req.user.sub, dto); }

  @Get('attempts/mine') @Roles(Role.APPRENANT)
  mine(@Req() req: AuthRequest) { return this.attempts.myResults(req.user.sub); }

  @Get('attempts/:id/result') @Roles(Role.APPRENANT)
  result(@Param('id') id: string, @Req() req: AuthRequest) { return this.attempts.resultForLearner(id, req.user.sub); }

  @Get('attempts') @Roles(Role.FORMATEUR)
  forTeacher(@Req() req: AuthRequest) { return this.attempts.forTeacher(req.user.sub); }

  @Post('attempts/:id/questions/:questionId/grade') @Roles(Role.FORMATEUR)
  grade(@Param('id') id: string, @Param('questionId') questionId: string, @Body() dto: GradeAnswerDto, @Req() req: AuthRequest) { return this.attempts.grade(id, questionId, req.user.sub, dto); }
}
