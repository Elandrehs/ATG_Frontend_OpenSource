export type RequestType = 'maintenance' | 'assignment';

export class VehicleRequest {
  id!: number;
  type!: RequestType; // 'maintenance' o 'assignment'
  title?: string;     // solo para maintenance
  description!: string;
  budget?: number;    // solo para maintenance
  vehicleId!: number;
  driverId!: number;
  mechanicId!: number;
  accepted!: boolean;

  constructor(data: Partial<VehicleRequest>) {
    this.id = data.id ?? 0;
    this.type = data.type ?? 'assignment'; // default a 'assignment' si no se pasa
    this.title = data.title;
    this.description = data.description || '';
    this.budget = data.budget;
    this.vehicleId = data.vehicleId ?? 0;
    this.driverId = data.driverId ?? 0;
    this.mechanicId = data.mechanicId ?? 0;
    this.accepted = data.accepted ?? false;
  }
}
