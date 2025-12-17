import React, { useState, createContext, useContext, useEffect } from 'react';
import { UserRole, Restaurant, MenuItem, CartItem, Order, OrderStatus } from './types';
import { MOCK_RESTAURANTS, MOCK_ORDERS } from './constants';
import { RestaurantCard } from './components/Customer/RestaurantCard';
import { Button } from './components/Shared/Button';
import { Badge } from './components/Shared/Badge';
import { DashboardChart } from './components/Admin/DashboardChart';
import { AIChat } from './components/Customer/AIChat';
import { 
  ShoppingBag, 
  User as UserIcon, 
  MapPin, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  ChefHat, 
  Bike, 
  LogOut,
  Menu as MenuIcon,
  X,
  CreditCard,
  CheckCircle,
  Clock
} from 'lucide-react';

// --- Context & State Management ---

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
  orders: Order[];
  placeOrder: () => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  restaurants: Restaurant[];
  currentUser: { name: string; address: string };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};

// --- Main App Component ---

export default function App() {
  const [role, setRole] = useState<UserRole>(UserRole.CUSTOMER);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [restaurants] = useState<Restaurant[]>(MOCK_RESTAURANTS);
  
  // Hardcoded current user
  const currentUser = {
    name: "Alex Doe",
    address: "101 Tech Park, Silicon Valley"
  };

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === itemId) {
        return { ...i, quantity: Math.max(0, i.quantity + delta) };
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const clearCart = () => setCart([]);

  const placeOrder = () => {
    if (cart.length === 0) return;
    
    // Assume all items from same restaurant for simplicity, or just take the first one
    const restaurantId = restaurants.find(r => r.menu.some(m => m.id === cart[0].id))?.name || "Unknown Restaurant";

    const newOrder: Order = {
      id: `o${Date.now()}`,
      userId: 'currentUser',
      restaurantName: restaurantId,
      items: [...cart],
      total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      status: OrderStatus.PENDING,
      timestamp: Date.now(),
      address: currentUser.address
    };

    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    alert("Order placed successfully! You can track it in the Orders tab.");
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const value = {
    role,
    setRole,
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    orders,
    placeOrder,
    updateOrderStatus,
    restaurants,
    currentUser
  };

  return (
    <AppContext.Provider value={value}>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 bg-gray-50 pb-20 md:pb-0">
          {role === UserRole.CUSTOMER && <CustomerView />}
          {role === UserRole.ADMIN && <AdminView />}
          {role === UserRole.RIDER && <RiderView />}
        </main>
      </div>
    </AppContext.Provider>
  );
}

// --- Navigation ---

const Navbar = () => {
  const { role, setRole, cart } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <span className="text-2xl font-bold text-orange-500 flex items-center gap-2">
              <ShoppingBag className="h-8 w-8" />
              FoodFlow
            </span>
            <div className="hidden md:flex ml-10 space-x-4">
              <NavButton active={role === UserRole.CUSTOMER} onClick={() => setRole(UserRole.CUSTOMER)}>Customer</NavButton>
              <NavButton active={role === UserRole.ADMIN} onClick={() => setRole(UserRole.ADMIN)}>Admin</NavButton>
              <NavButton active={role === UserRole.RIDER} onClick={() => setRole(UserRole.RIDER)}>Rider</NavButton>
            </div>
          </div>
          <div className="flex items-center gap-4">
             {role === UserRole.CUSTOMER && (
               <div className="relative p-2 text-gray-600 hover:text-orange-500 cursor-pointer">
                  <ShoppingBag size={24} />
                  {cart.length > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                      {cart.reduce((a, b) => a + b.quantity, 0)}
                    </span>
                  )}
               </div>
             )}
             <div className="md:hidden">
               <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-500">
                 {isMobileMenuOpen ? <X /> : <MenuIcon />}
               </button>
             </div>
          </div>
        </div>
      </div>
      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 py-2">
           <div className="flex flex-col px-4 space-y-2">
              <MobileNavButton active={role === UserRole.CUSTOMER} onClick={() => {setRole(UserRole.CUSTOMER); setIsMobileMenuOpen(false)}}>Customer</MobileNavButton>
              <MobileNavButton active={role === UserRole.ADMIN} onClick={() => {setRole(UserRole.ADMIN); setIsMobileMenuOpen(false)}}>Admin</MobileNavButton>
              <MobileNavButton active={role === UserRole.RIDER} onClick={() => {setRole(UserRole.RIDER); setIsMobileMenuOpen(false)}}>Rider</MobileNavButton>
           </div>
        </div>
      )}
    </nav>
  );
};

const NavButton = ({ active, children, onClick }: any) => (
  <button
    onClick={onClick}
    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      active ? 'bg-orange-50 text-orange-600' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
    }`}
  >
    {children}
  </button>
);

const MobileNavButton = ({ active, children, onClick }: any) => (
  <button
    onClick={onClick}
    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${
      active ? 'bg-orange-50 text-orange-600' : 'text-gray-500 hover:bg-gray-50'
    }`}
  >
    {children}
  </button>
);

// --- Customer Views ---

const CustomerView = () => {
  const { restaurants, cart, placeOrder, updateQuantity, removeFromCart, orders } = useAppContext();
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [view, setView] = useState<'browse' | 'cart' | 'orders'>('browse');

  // Helper to flatten menu for AI
  const allMenuItems = restaurants.flatMap(r => r.menu);

  // Simple sticky cart summary
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (view === 'orders') {
      return (
          <div className="max-w-3xl mx-auto p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">My Orders</h2>
                <Button variant="secondary" onClick={() => setView('browse')}>Back to Browse</Button>
              </div>
              <div className="space-y-4">
                  {orders.filter(o => o.userId === 'currentUser').length === 0 ? (
                      <div className="text-center py-10 text-gray-500">No past orders.</div>
                  ) : orders.filter(o => o.userId === 'currentUser').map(order => (
                      <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                          <div className="flex justify-between items-start mb-4">
                              <div>
                                  <h3 className="font-bold text-lg">{order.restaurantName}</h3>
                                  <p className="text-sm text-gray-500">{new Date(order.timestamp).toLocaleString()}</p>
                              </div>
                              <Badge status={order.status} />
                          </div>
                          <div className="border-t border-b border-gray-100 py-3 my-3 space-y-2">
                              {order.items.map(item => (
                                  <div key={item.id} className="flex justify-between text-sm">
                                      <span>{item.quantity}x {item.name}</span>
                                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                                  </div>
                              ))}
                          </div>
                          <div className="flex justify-between items-center font-bold">
                              <span>Total</span>
                              <span>${order.total.toFixed(2)}</span>
                          </div>
                          {order.status !== OrderStatus.DELIVERED && order.status !== OrderStatus.CANCELLED && (
                              <div className="mt-4 bg-blue-50 p-3 rounded-lg flex items-center text-blue-800 text-sm">
                                  <Bike size={16} className="mr-2" />
                                  Tracking enabled for this order
                              </div>
                          )}
                      </div>
                  ))}
              </div>
          </div>
      )
  }

  if (view === 'cart') {
    return (
      <div className="max-w-3xl mx-auto p-6">
         <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Your Cart</h2>
            <Button variant="secondary" onClick={() => setView('browse')}>Back to Menu</Button>
         </div>
         
         {cart.length === 0 ? (
           <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
             <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
             <p className="text-gray-500">Your cart is empty.</p>
             <Button className="mt-4" onClick={() => setView('browse')}>Browse Food</Button>
           </div>
         ) : (
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <div className="md:col-span-2 space-y-4">
               {cart.map(item => (
                 <div key={item.id} className="bg-white p-4 rounded-lg shadow-sm flex justify-between items-center">
                   <div className="flex items-center gap-4">
                     <img src={item.image} alt={item.name} className="w-16 h-16 rounded-md object-cover" />
                     <div>
                       <h4 className="font-semibold">{item.name}</h4>
                       <p className="text-gray-500 text-sm">${item.price}</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-3">
                     <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-gray-100 rounded"><Minus size={16} /></button>
                     <span className="w-8 text-center font-medium">{item.quantity}</span>
                     <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-gray-100 rounded"><Plus size={16} /></button>
                     <button onClick={() => removeFromCart(item.id)} className="text-red-500 ml-2 p-1 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                   </div>
                 </div>
               ))}
             </div>
             <div className="bg-white p-6 rounded-xl shadow-sm h-fit">
               <h3 className="font-bold text-lg mb-4">Order Summary</h3>
               <div className="space-y-2 text-sm text-gray-600 mb-4">
                 <div className="flex justify-between"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
                 <div className="flex justify-between"><span>Delivery Fee</span><span>$2.99</span></div>
                 <div className="flex justify-between"><span>Tax</span><span>${(cartTotal * 0.1).toFixed(2)}</span></div>
               </div>
               <div className="border-t pt-4 flex justify-between font-bold text-lg mb-6">
                 <span>Total</span>
                 <span>${(cartTotal + 2.99 + (cartTotal * 0.1)).toFixed(2)}</span>
               </div>
               <Button className="w-full" size="lg" onClick={() => { placeOrder(); setView('orders'); }}>
                  Checkout
               </Button>
             </div>
           </div>
         )}
      </div>
    );
  }

  // Browse View
  return (
    <div className="relative min-h-screen">
      <header className="bg-orange-500 text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Delicious Food, Delivered.</h1>
          <div className="relative max-w-xl">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-3 border-transparent rounded-lg leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:bg-white focus:ring-0"
              placeholder="Search for restaurants, cuisines, or dishes..."
            />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8 flex justify-between items-center">
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 md:pb-0">
                {['All', 'Pizza', 'Burger', 'Sushi', 'Vegan', 'Dessert'].map(cat => (
                    <button key={cat} className="px-4 py-2 bg-gray-100 hover:bg-orange-100 hover:text-orange-600 rounded-full text-sm font-medium transition-colors whitespace-nowrap">
                        {cat}
                    </button>
                ))}
            </div>
            <div className="hidden md:flex gap-2">
                 <Button variant="ghost" size="sm" onClick={() => setView('orders')}>My Orders</Button>
            </div>
        </div>

        {selectedRestaurant ? (
          <RestaurantDetail restaurant={selectedRestaurant} onBack={() => setSelectedRestaurant(null)} />
        ) : (
          <div>
             <h2 className="text-xl font-bold text-gray-900 mb-6">Featured Restaurants</h2>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
               {restaurants.map(r => (
                 <RestaurantCard key={r.id} restaurant={r} onClick={() => setSelectedRestaurant(r)} />
               ))}
             </div>
          </div>
        )}
      </div>

      {/* Floating Cart & AI Chat */}
      {cart.length > 0 && view === 'browse' && (
          <div className="fixed bottom-6 left-6 z-40">
             <button onClick={() => setView('cart')} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-3 transition-transform hover:scale-105">
                <ShoppingBag size={20} />
                <span className="font-bold">{cart.length} items</span>
                <span className="bg-green-800 px-2 py-0.5 rounded text-sm">${cartTotal.toFixed(2)}</span>
             </button>
          </div>
      )}
      
      <AIChat menuItems={allMenuItems} />
    </div>
  );
};

// --- Restaurant Detail Component ---
const RestaurantDetail = ({ restaurant, onBack }: { restaurant: Restaurant, onBack: () => void }) => {
    const { addToCart } = useAppContext();
    
    return (
        <div className="animate-fade-in">
            <button onClick={onBack} className="mb-4 text-orange-600 font-medium hover:underline flex items-center">
                ← Back to Restaurants
            </button>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
                 <div className="h-64 w-full relative">
                    <img src={restaurant.image} className="w-full h-full object-cover" alt={restaurant.name} />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-white">
                        <h1 className="text-3xl font-bold">{restaurant.name}</h1>
                        <p className="opacity-90">{restaurant.tags.join(' • ')}</p>
                    </div>
                 </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {restaurant.menu.map(item => (
                    <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 hover:border-orange-200 transition-colors group">
                        <img src={item.image} alt={item.name} className="w-28 h-28 rounded-lg object-cover bg-gray-100" />
                        <div className="flex flex-col flex-1">
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{item.name}</h3>
                                <span className="font-bold text-gray-900">${item.price}</span>
                            </div>
                            <p className="text-gray-500 text-sm mt-1 line-clamp-2">{item.description}</p>
                            <div className="mt-auto flex justify-between items-center">
                                <div className="flex gap-2">
                                    {item.isVegetarian && <span className="text-[10px] uppercase font-bold text-green-600 bg-green-50 px-2 py-1 rounded">Veg</span>}
                                    {item.isSpicy && <span className="text-[10px] uppercase font-bold text-red-600 bg-red-50 px-2 py-1 rounded">Spicy</span>}
                                </div>
                                <Button size="sm" onClick={() => addToCart(item)}>Add</Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

// --- Admin View ---

const AdminView = () => {
  const { orders, updateOrderStatus } = useAppContext();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'menu'>('dashboard');

  const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
  const totalOrders = orders.length;

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 p-4 hidden md:block">
        <div className="space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <div className="w-5"><ChefHat size={20} /></div>
            <span className="font-medium">Overview</span>
          </button>
          <button 
             onClick={() => setActiveTab('orders')}
             className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'orders' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <div className="w-5"><ShoppingBag size={20} /></div>
            <span className="font-medium">Live Orders</span>
            {orders.some(o => o.status === OrderStatus.PENDING) && <span className="w-2 h-2 bg-red-500 rounded-full"></span>}
          </button>
          <button 
             onClick={() => setActiveTab('menu')}
             className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'menu' ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <div className="w-5"><MenuIcon size={20} /></div>
            <span className="font-medium">Menu Manager</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
                <h3 className="text-3xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</h3>
                <span className="text-green-500 text-sm font-medium">+12.5% vs last week</span>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500 mb-1">Total Orders</p>
                <h3 className="text-3xl font-bold text-gray-900">{totalOrders}</h3>
                <span className="text-green-500 text-sm font-medium">+5.2% vs last week</span>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500 mb-1">Active Riders</p>
                <h3 className="text-3xl font-bold text-gray-900">12</h3>
                <span className="text-gray-400 text-sm font-medium">Out of 15 registered</span>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Revenue Analytics</h3>
              <DashboardChart />
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
             <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Live Orders</h2>
                <div className="flex gap-2">
                   <Button variant="ghost" size="sm">Filter by Status</Button>
                   <Button variant="ghost" size="sm">Export CSV</Button>
                </div>
             </div>
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                   <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                   </thead>
                   <tbody className="bg-white divide-y divide-gray-200">
                      {orders.map(order => (
                         <tr key={order.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{order.id}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.userId}</td>
                            <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                               {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${order.total.toFixed(2)}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                               <Badge status={order.status} />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 space-x-2">
                               {order.status === OrderStatus.PENDING && (
                                 <Button size="sm" onClick={() => updateOrderStatus(order.id, OrderStatus.PREPARING)}>Accept</Button>
                               )}
                               {order.status === OrderStatus.PREPARING && (
                                 <Button size="sm" variant="secondary" onClick={() => updateOrderStatus(order.id, OrderStatus.READY_FOR_PICKUP)}>Mark Ready</Button>
                               )}
                               {order.status === OrderStatus.READY_FOR_PICKUP && (
                                 <span className="text-gray-400 italic">Waiting for rider...</span>
                               )}
                            </td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {activeTab === 'menu' && (
           <div className="text-center py-20 text-gray-500">
              <MenuIcon size={48} className="mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium">Menu Management</h3>
              <p>Feature to add/edit menu items would go here.</p>
           </div>
        )}
      </div>
    </div>
  );
};

// --- Rider View ---

const RiderView = () => {
  const { orders, updateOrderStatus } = useAppContext();
  const [isOnline, setIsOnline] = useState(true);

  // Filter available orders for riders
  const availableOrders = orders.filter(o => o.status === OrderStatus.READY_FOR_PICKUP);
  const myOrders = orders.filter(o => o.status === OrderStatus.OUT_FOR_DELIVERY);

  return (
    <div className="max-w-lg mx-auto p-4 space-y-6">
       <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
             <div className="bg-gray-100 p-2 rounded-full">
                <Bike size={24} className="text-gray-700" />
             </div>
             <div>
                <h2 className="font-bold text-gray-900">John Rider</h2>
                <div className="flex items-center gap-2 text-xs">
                   <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                   <span className={isOnline ? 'text-green-600' : 'text-gray-500'}>{isOnline ? 'Online' : 'Offline'}</span>
                </div>
             </div>
          </div>
          <button 
            onClick={() => setIsOnline(!isOnline)} 
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${isOnline ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}
          >
             {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
       </div>

       {isOnline ? (
          <>
             {/* Active Deliveries */}
             {myOrders.length > 0 && (
                <div>
                   <h3 className="font-bold text-lg mb-3">Active Deliveries</h3>
                   <div className="space-y-3">
                      {myOrders.map(order => (
                         <div key={order.id} className="bg-blue-50 border border-blue-100 p-4 rounded-xl shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                               <div>
                                  <h4 className="font-bold text-gray-900">Order #{order.id}</h4>
                                  <p className="text-sm text-gray-600">{order.address}</p>
                               </div>
                               <Badge status={order.status} />
                            </div>
                            <Button 
                              className="w-full mt-2" 
                              onClick={() => updateOrderStatus(order.id, OrderStatus.DELIVERED)}
                            >
                               Confirm Delivery
                            </Button>
                         </div>
                      ))}
                   </div>
                </div>
             )}

             {/* Job Board */}
             <div>
                <h3 className="font-bold text-lg mb-3">Available Jobs</h3>
                {availableOrders.length === 0 ? (
                   <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                      <p className="text-gray-500">No new orders available near you.</p>
                   </div>
                ) : (
                   <div className="space-y-3">
                      {availableOrders.map(order => (
                         <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <div className="flex justify-between items-start mb-4">
                               <div className="flex items-start gap-3">
                                  <div className="mt-1 bg-orange-100 p-1.5 rounded">
                                     <MapPin size={16} className="text-orange-600" />
                                  </div>
                                  <div>
                                     <h4 className="font-bold text-gray-900">{order.restaurantName}</h4>
                                     <p className="text-sm text-gray-500">2.4 km • Est. earnings $5.50</p>
                                  </div>
                               </div>
                               <span className="font-bold text-lg">${order.total.toFixed(2)}</span>
                            </div>
                            <div className="flex gap-2 text-sm text-gray-600 mb-4 bg-gray-50 p-2 rounded">
                               <span className="font-medium">Deliver to:</span>
                               <span className="truncate">{order.address}</span>
                            </div>
                            <Button 
                               className="w-full" 
                               onClick={() => updateOrderStatus(order.id, OrderStatus.OUT_FOR_DELIVERY)}
                            >
                               Accept Delivery
                            </Button>
                         </div>
                      ))}
                   </div>
                )}
             </div>
          </>
       ) : (
          <div className="text-center py-20 text-gray-400">
             <Bike size={64} className="mx-auto mb-4 opacity-20" />
             <p>You are currently offline.</p>
             <p className="text-sm">Go online to start receiving orders.</p>
          </div>
       )}
    </div>
  );
};
