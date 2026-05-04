export class UpdateUserDto {
  email?: string;
  name?: string;
  password?: string;
  role?: 'admin' | 'manager' | 'operator';
}
