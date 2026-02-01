import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yeni kullanıcı kaydı' })
  @ApiResponse({ status: 201, description: 'Kayıt başarılı, JWT döner.' })
  @ApiResponse({ status: 409, description: 'E-posta zaten kayıtlı.' })
  async register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Giriş (JWT alır)' })
  @ApiResponse({ status: 200, description: 'Giriş başarılı, JWT döner.' })
  @ApiResponse({ status: 401, description: 'E-posta veya şifre hatalı.' })
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Korumalı endpoint örneği – giriş yapmış kullanıcı bilgisi' })
  @ApiResponse({ status: 200, description: 'Kullanıcı bilgisi.' })
  @ApiResponse({ status: 401, description: 'Yetkisiz.' })
  async me(@CurrentUser() user: { id: string; email: string; name: string | null }) {
    return user;
  }
}
