import { Controller, Post, Patch, Body, Param, ParseIntPipe } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from 'generated/prisma/client';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async createUser(@Body() body: { name: string }): Promise<User> {
    return await this.userService.createUser(body.name);
  }

  @Patch(':id')
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { name: string }
  ): Promise<User> {
    return await this.userService.updateUser(id, body.name);
  }
}