export class Driver {
  id: number;
  userId: number;

  constructor(driver: {
    id?: number;
    userId?: number;
  }) {
    this.id = driver.id || 0;
    this.userId = driver.userId || 0;
  }
}
