import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** Kullanıcı verisi için veri erişim katmanı (Repository) */
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUniqueByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  async findUniqueById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true },
    });
  }

  async create(data: { email: string; password: string; name?: string | null }) {
    return this.prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        password: data.password,
        name: data.name ?? null,
      },
    });
  }
}
