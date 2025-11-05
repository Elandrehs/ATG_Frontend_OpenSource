export class Mechanic {
  id: number;
  userId: number;

  constructor(mechanic: {
    id?: number;
    userId?: number;
  }) {
    this.id = mechanic.id || 0;
    this.userId = mechanic.userId || 0;
  }
}
