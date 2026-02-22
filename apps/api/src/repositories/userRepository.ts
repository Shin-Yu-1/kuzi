export type AuthUser = {
  userId: string;
  password: string;
};

export interface UserRepository {
  findByUserId(userId: string): AuthUser | null;
  create(user: AuthUser): AuthUser;
}

export class InMemoryUserRepository implements UserRepository {
  constructor(private readonly users: AuthUser[]) {}

  findByUserId(userId: string): AuthUser | null {
    return this.users.find((user) => user.userId === userId) ?? null;
  }

  create(user: AuthUser): AuthUser {
    this.users.push(user);
    return user;
  }
}
