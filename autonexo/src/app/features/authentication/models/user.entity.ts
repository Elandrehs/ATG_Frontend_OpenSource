export class User {
  id: number;
  username: string;
  password: string;
  phoneNumber: string;
  email: string;

  constructor(user: {
    id?: number;
    username?: string;
    password?: string;
    phoneNumber?: string;
    email?: string;
  }) {
    this.id = user.id || 0;
    this.username = user.username || '';
    this.password = user.password || '';
    this.phoneNumber = user.phoneNumber || '';
    this.email = user.email || '';
  }
}
