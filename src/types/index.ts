export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'penjual' | 'pembeli';

  latitude?: number;
  longitude?: number;

  ktp?: string;

  created_at: string;

  is_seller?: boolean;

  avatar?: string;

  bank_name?: string;
  bank_account?: string;
  bank_owner?: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  size: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  category: Category;
  seller: {
    id: number;
    name: string;
    phone: string;
    latitude: number;
    longitude: number;

    bank_name?: string;
    bank_account?: string;
    bank_owner?: string;
    avatar?: string;
    
  };
  
}

export interface Order {
  id: number;
  qty: number;
  total_price: number;
  payment_method: 'COD' | 'TRANSFER';
  status: 'menunggu' | 'diproses' |'dikirim'| 'selesai' | 'dibatalkan';
  product: {
    id: number;
    name: string;
    image: string;
    price: number;
  };
  distance: number;
shipping_cost: number;
  seller: {
    id: number;
    name: string;
    phone: string;
  };
  created_at: string;
  payment_status: string;
  payment_proof?: string;
}