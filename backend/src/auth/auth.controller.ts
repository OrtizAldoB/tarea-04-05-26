import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { Request, Response } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    return this.authService.register(createUserDto);
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }, @Res() res: Response) {
    const user = await this.authService.validateUser(body.email, body.password);
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }
    const { token, user: profile } = await this.authService.login(user);
    res.cookie('SGTE_TOKEN', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 4 * 60 * 60 * 1000,
    });
    return res.json({ profile });
  }

  @Post('logout')
  async logout(@Res() res: Response) {
    res.clearCookie('SGTE_TOKEN');
    return res.json({ message: 'Sesión cerrada' });
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: Request) {
    return req.user;
  }
}
