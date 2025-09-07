export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  imagePath?: string; // Path to image file instead of base64
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
} 