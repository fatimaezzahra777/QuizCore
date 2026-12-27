import { connect, disconnect, model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserSchema } from './users/schemas/user.schema';
import { Role } from './users/role.enum';
import { ClassRoom, ClassSchema } from './classes/schemas/class.schema';
import { Quiz, QuizSchema } from './quizzes/schemas/quiz.schema';

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI doit être configuré');
  await connect(uri);
  const UserModel = model<User>(User.name, UserSchema);
  const ClassModel = model<ClassRoom>(ClassRoom.name, ClassSchema);
  const QuizModel = model<Quiz>(Quiz.name, QuizSchema);

  const teacher = await UserModel.findOneAndUpdate(
    { email: 'formateur@quizcore.test' },
    { name: 'Formateur Demo', email: 'formateur@quizcore.test', passwordHash: await bcrypt.hash('Formateur123!', 10), role: Role.FORMATEUR },
    { upsert: true, new: true },
  );
  const learner = await UserModel.findOneAndUpdate(
    { email: 'apprenant@quizcore.test' },
    { name: 'Apprenant Demo', email: 'apprenant@quizcore.test', passwordHash: await bcrypt.hash('Apprenant123!', 10), role: Role.APPRENANT },
    { upsert: true, new: true },
  );
  const room = await ClassModel.findOneAndUpdate(
    { code: 'DEMO2026' },
    { name: 'Classe de démonstration', description: 'Classe de test QuizCore', code: 'DEMO2026', teacherId: teacher.id, memberIds: [], invitations: [{ userId: learner.id, email: learner.email, status: 'EN_ATTENTE' }] },
    { upsert: true, new: true },
  );
  await QuizModel.findOneAndUpdate(
    { classId: room.id, title: 'Quiz de démonstration' },
    { classId: room.id, teacherId: teacher.id, title: 'Quiz de démonstration', description: 'Quiz mixte pour tester le parcours', status: 'PUBLIE', questions: [
      { type: 'QCM', statement: 'Quelle planète est la plus proche du Soleil ?', points: 2, choices: ['Mercure', 'Mars', 'Jupiter'], correctChoices: ['Mercure'], multiple: false },
      { type: 'EXPLAIN', statement: 'Expliquez brièvement le rôle de la photosynthèse.', points: 3, choices: [], correctChoices: [], multiple: false, correctionInstructions: 'Évaluer la transformation de lumière en énergie chimique.' },
    ] },
    { upsert: true, new: true },
  );
  console.log('Données de démonstration créées');
  console.log('Formateur : formateur@quizcore.test / Formateur123!');
  console.log('Apprenant : apprenant@quizcore.test / Apprenant123!');
  await disconnect();
}

void seed();
