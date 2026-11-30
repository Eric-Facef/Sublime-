import { PrismaClient } from '@prisma/client';

// Uma única instância do client para toda a aplicação.
export const prisma = new PrismaClient();
