import { Restaurant, Order, OrderStatus, UserRole } from './types';

export const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: 'r1',
    name: "Luigi's Italian",
    rating: 4.8,
    deliveryTime: "25-35 min",
    minOrder: 15,
    tags: ["Italian", "Pizza", "Pasta"],
    image: "https://picsum.photos/400/300?random=1",
    menu: [
      { id: 'm1', name: "Margherita Pizza", description: "Tomato sauce, mozzarella, and basil", price: 14, category: "Mains", image: "https://picsum.photos/200/200?random=11", available: true, isVegetarian: true },
      { id: 'm2', name: "Spaghetti Carbonara", description: "Egg, hard cheese, cured pork, and black pepper", price: 16, category: "Mains", image: "https://picsum.photos/200/200?random=12", available: true },
      { id: 'm3', name: "Tiramisu", description: "Coffee-flavoured Italian dessert", price: 8, category: "Desserts", image: "https://picsum.photos/200/200?random=13", available: true, isVegetarian: true },
    ]
  },
  {
    id: 'r2',
    name: "Burger Kingpin",
    rating: 4.5,
    deliveryTime: "15-25 min",
    minOrder: 10,
    tags: ["American", "Burgers", "Fast Food"],
    image: "https://picsum.photos/400/300?random=2",
    menu: [
      { id: 'm4', name: "Classic Cheeseburger", description: "Beef patty, cheddar, lettuce, tomato, special sauce", price: 12, category: "Burgers", image: "https://picsum.photos/200/200?random=14", available: true },
      { id: 'm5', name: "Spicy Chicken Sandwich", description: "Crispy chicken breast with spicy mayo", price: 11, category: "Burgers", image: "https://picsum.photos/200/200?random=15", available: true, isSpicy: true },
      { id: 'm6', name: "Fries", description: "Golden crispy potato fries", price: 4, category: "Sides", image: "https://picsum.photos/200/200?random=16", available: true, isVegetarian: true },
    ]
  },
  {
    id: 'r3',
    name: "Sushi Zen",
    rating: 4.9,
    deliveryTime: "30-45 min",
    minOrder: 20,
    tags: ["Japanese", "Sushi", "Healthy"],
    image: "https://picsum.photos/400/300?random=3",
    menu: [
      { id: 'm7', name: "Salmon Nigiri", description: "Fresh salmon over pressed vinegared rice", price: 6, category: "Sushi", image: "https://picsum.photos/200/200?random=17", available: true },
      { id: 'm8', name: "Dragon Roll", description: "Eel, cucumber, avocado topping", price: 15, category: "Sushi", image: "https://picsum.photos/200/200?random=18", available: true },
    ]
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'o1',
    userId: 'u1',
    restaurantName: "Luigi's Italian",
    items: [
      { id: 'm1', name: "Margherita Pizza", price: 14, quantity: 1, description: "", category: "Mains", image: "", available: true },
    ],
    total: 14,
    status: OrderStatus.PREPARING,
    timestamp: Date.now() - 1000 * 60 * 15, // 15 mins ago
    address: "123 Main St, Apt 4B"
  },
  {
    id: 'o2',
    userId: 'u2',
    restaurantName: "Sushi Zen",
    items: [
      { id: 'm7', name: "Salmon Nigiri", price: 6, quantity: 2, description: "", category: "Sushi", image: "", available: true },
    ],
    total: 12,
    status: OrderStatus.PENDING,
    timestamp: Date.now() - 1000 * 60 * 2, // 2 mins ago
    address: "456 Oak Ave"
  }
];