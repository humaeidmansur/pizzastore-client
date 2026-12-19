export type MenuItem = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  ingredients: string[];
  vendorId: string;
  vendorName: string;
  status: "pending" | "approved" | "rejected";
  isActive: boolean;
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  createdAt?: string;
};

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled" | "delivered";

export type OrderItem = {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
};

export type Order = {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  vendorId: string;
  vendorName: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  deliveryAddress: string;
  phone: string;
  note?: string;
  customerHiddenAt?: string | null;
  updatedAt?: string;
  createdAt: string;
};

export const CATEGORIES = ["Cheese", "Pepperoni", "BBQ Chicken", "Vegetarian", "Spicy", "Seafood"] as const;
