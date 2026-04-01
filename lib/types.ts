// データ型定義

export interface Shop {
  id: string;
  name: string;
  description: string;
  phone: string;
  address: string;
  businessHours: string;
  imageUrl: string;
}

export interface Girl {
  id: string;
  shopId: string;
  name: string;
  age: number;
  height: number;
  bust: number;
  waist: number;
  hip: number;
  bloodType: string;
  imageUrls: string[];
  thumbnailUrl: string;
  description: string;
  charmPoints: string[];
  availableOptions: string[];
  schedule: {
    date: string;
    available: boolean;
    timeSlots: string[];
  }[];
  ranking: number;
  viewCount: number;
  isNew: boolean;
  createdAt: string;
}

export interface PricePlan {
  duration: number; // 分
  price: number;
  shopId: string;
}

export interface Review {
  id: string;
  girlId: string;
  shopId: string;
  rating: number;
  comment: string;
  date: string;
  userName: string;
  verified: boolean;
}

export interface Booking {
  id: string;
  girlId: string;
  shopId: string;
  customerName: string;
  customerPhone: string;
  date: string;
  timeSlot: string;
  duration: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface FilterOptions {
  ageMin?: number;
  ageMax?: number;
  heightMin?: number;
  heightMax?: number;
  bustMin?: number;
  bustMax?: number;
  availableOptions?: string[];
  shopId?: string;
  isNew?: boolean;
}
