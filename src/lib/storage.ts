import type { Parcel } from './types';

const KEY = 'doorready_parcels_v1';

const isCodSeed = (id: string): Parcel => ({
  id,
  flat: 'B-1204',
  courier: 'Amazon',
  paymentType: 'cod',
  amount: 899,
  approvalStatus: 'approved',
  status: 'received',
  arrivalTime: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  receivedTime: new Date(Date.now() - 44 * 60 * 1000).toISOString(),
  collectedTime: null,
  pickupCode: '4821',
});

const prepaidSeed = (id: string): Parcel => ({
  id,
  flat: 'B-1204',
  courier: 'Flipkart',
  paymentType: 'prepaid',
  amount: null,
  approvalStatus: 'not_required',
  status: 'collected',
  arrivalTime: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  receivedTime: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  collectedTime: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
  pickupCode: '9173',
});

function makeId(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `DR-${num}`;
}

export { makeId };

function seed(): Parcel[] {
  return [isCodSeed(makeId()), prepaidSeed(makeId())];
}

export function loadParcels(): Parcel[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('bad');
    return parsed as Parcel[];
  } catch {
    const s = seed();
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  }
}

export function saveParcels(parcels: Parcel[]) {
  localStorage.setItem(KEY, JSON.stringify(parcels));
}

export function resetParcels(): Parcel[] {
  const s = seed();
  localStorage.setItem(KEY, JSON.stringify(s));
  return s;
}
