export class TokenBlacklist {
  private readonly expByJti = new Map<string, number>();

  add(jti: string, expUnixSeconds: number): void {
    this.cleanup();
    this.expByJti.set(jti, expUnixSeconds);
  }

  has(jti: string): boolean {
    this.cleanup();
    const exp = this.expByJti.get(jti);
    if (!exp) {
      return false;
    }

    if (exp <= this.now()) {
      this.expByJti.delete(jti);
      return false;
    }

    return true;
  }

  cleanup(): void {
    const now = this.now();
    for (const [jti, exp] of this.expByJti.entries()) {
      if (exp <= now) {
        this.expByJti.delete(jti);
      }
    }
  }

  private now(): number {
    return Math.floor(Date.now() / 1000);
  }
}
