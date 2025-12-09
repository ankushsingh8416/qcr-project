import { TableStatus, OrderStatus } from './enums';

export interface Waiter {
  id: number;
  username: string;
  password: string;
  email: string;
  name: string;
  is_active: boolean;
  last_login?: Date;
  created_at: Date;
}

export interface QRToken {
  id: number;
  token: string;
  waiter_id: number;
  expires_at: Date;
  is_used: boolean;
  created_at: Date;
}

export interface Floor {
  id: number;
  name: string;
  floor_number: number;
  description?: string;
}

export interface Table {
  id: number;
  floor_id: number;
  table_number: string;
  capacity: number;
  status: TableStatus;
  current_waiter_id?: number;
}

export interface MenuItem {
  id: number;
  category_id: number;
  name: string;
  description?: string;
  price: number;
  is_available: boolean;
  image_url?: string;
}

export interface Order {
  id: number;
  table_id: number;
  waiter_id: number;
  order_number: string;
  total_amount: number;
  status: OrderStatus;
  instructions?: string;
  created_at: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}
