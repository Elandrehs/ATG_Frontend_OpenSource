export class Inventory {
  id!: number;
  name!: string;
  mechanicId!: number;

  constructor(data: Partial<Inventory>) {
    this.id = data.id ?? 0;
    this.name = data.name ?? '';
    this.mechanicId = data.mechanicId ?? 0;
  }
}
