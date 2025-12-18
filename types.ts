
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  lineNotifyToken?: string;
}

export interface Vehicle {
  id: string;
  ownerId: string;
  name: string;
  plate: string;
  prbDate: string; // ISO Date
  insDate: string; // ISO Date
  photoUrl?: string; // Vehicle profile photo
}

export interface ParkingStatus {
  active: boolean;
  location?: string;
  floor?: string;
  pillar?: string;
  imageUrl?: string;
  createdAt?: number; // Timestamp
  lat?: number;
  lng?: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  timestamp: number;
}
