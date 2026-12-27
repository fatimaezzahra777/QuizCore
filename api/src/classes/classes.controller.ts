import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { Role } from '../users/role.enum';
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { InviteDto } from './dto/invite.dto';

type AuthRequest = Request & { user: { sub: string } };

@ApiTags('classes')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('classes')
export class ClassesController {
  constructor(private classes: ClassesService) {}

  @Post()
  @Roles(Role.FORMATEUR)
  create(@Body() dto: CreateClassDto, @Req() req: AuthRequest) { return this.classes.create(dto, req.user.sub); }

  @Get()
  @Roles(Role.FORMATEUR)
  mine(@Req() req: AuthRequest) { return this.classes.findMine(req.user.sub); }

  @Get(':id')
  @Roles(Role.FORMATEUR)
  get(@Param('id') id: string, @Req() req: AuthRequest) { return this.classes.getForTeacher(id, req.user.sub); }

  @Patch(':id')
  @Roles(Role.FORMATEUR)
  update(@Param('id') id: string, @Body() dto: UpdateClassDto, @Req() req: AuthRequest) { return this.classes.update(id, req.user.sub, dto); }

  @Post(':id/invitations')
  @Roles(Role.FORMATEUR)
  invite(@Param('id') id: string, @Body() dto: InviteDto, @Req() req: AuthRequest) { return this.classes.invite(id, req.user.sub, dto.email); }

  @Get('invitations/mine')
  @Roles(Role.APPRENANT)
  myInvitations(@Req() req: AuthRequest) { return this.classes.myInvitations(req.user.sub); }

  @Post(':id/invitations/accept')
  @Roles(Role.APPRENANT)
  accept(@Param('id') id: string, @Req() req: AuthRequest) { return this.classes.answer(id, req.user.sub, true); }

  @Post(':id/invitations/refuse')
  @Roles(Role.APPRENANT)
  refuse(@Param('id') id: string, @Req() req: AuthRequest) { return this.classes.answer(id, req.user.sub, false); }

  @Get(':id/members')
  @Roles(Role.FORMATEUR)
  members(@Param('id') id: string, @Req() req: AuthRequest) { return this.classes.members(id, req.user.sub); }
}
