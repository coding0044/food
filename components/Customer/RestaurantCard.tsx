import React from 'react';
import { Restaurant } from '../../types';
import { Star, Clock } from 'lucide-react';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick: () => void;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden border border-gray-100"
    >
      <div className="relative h-48 w-full">
        <img 
          src={restaurant.image} 
          alt={restaurant.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-2 right-2 bg-white px-2 py-1 rounded-lg text-xs font-bold shadow">
          {restaurant.deliveryTime}
        </div>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-gray-900">{restaurant.name}</h3>
          <div className="flex items-center bg-green-50 px-2 py-1 rounded text-green-700 text-sm font-bold">
            <span className="mr-1">{restaurant.rating}</span>
            <Star size={14} fill="currentColor" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-3">
          {restaurant.tags.map(tag => (
            <span key={tag} className="bg-gray-100 px-2 py-1 rounded">{tag}</span>
          ))}
        </div>
        <div className="flex items-center text-gray-400 text-sm">
           <Clock size={16} className="mr-1" /> Min order ${restaurant.minOrder}
        </div>
      </div>
    </div>
  );
};