export type Role = 'guard' | 'resident';

export type Language = 'en' | 'hi' | 'te';

export type PaymentType = 'prepaid' | 'cod';

export type ParcelStatus =
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'received'
  | 'collected';

export interface Parcel {
  id: string;
  flat: string;
  courier: string;
  paymentType: PaymentType;
  amount: number | null;
  approvalStatus: 'not_required' | 'approved' | 'rejected' | 'pending';
  status: ParcelStatus;
  arrivalTime: string; // ISO
  receivedTime: string | null;
  collectedTime: string | null;
  pickupCode: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user' | 'system';
  text: string;
  time: string; // ISO
}

export interface PartialParse {
  flat: string | null;
  courier: string | null;
  paymentType: PaymentType | null;
  amount: number | null;
}

export type WorkflowStep =
  | 'idle'
  | 'collecting'
  | 'confirming'
  | 'awaiting_resident'
  | 'awaiting_guard';

export interface WorkflowState {
  step: WorkflowStep;
  parsed: PartialParse | null;
  pendingParcelId: string | null;
}
