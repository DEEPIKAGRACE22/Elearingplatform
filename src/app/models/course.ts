export interface Course {
  id: number | string;
  title: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  price: number;
  rating: number;
  image: string;
  instructorId: number | string;
  trending: boolean;
  createdDate: string;
}
