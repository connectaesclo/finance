import { 
  Utensils, 
  ShoppingBag, 
  Car, 
  Receipt, 
  Activity, 
  TrendingUp, 
  Film,
  Layers,
  Home
} from 'lucide-react-native';

export const CATEGORIES = [
  { id: 'Rent', icon: Home, color: '#FF3B30' },
  { id: 'Food', icon: Utensils, color: '#FF9500' },
  { id: 'Shopping', icon: ShoppingBag, color: '#FF2D55' },
  { id: 'Transport', icon: Car, color: '#5856D6' },
  { id: 'Bills', icon: Receipt, color: '#FF3B30' },
  { id: 'Health', icon: Activity, color: '#4CD964' },
  { id: 'Investments', icon: TrendingUp, color: '#007AFF' },
  { id: 'Entertainment', icon: Film, color: '#AF52DE' },
  { id: 'Other', icon: Layers, color: '#8E8E93' },
];

export const getCategoryIcon = (id: string) => {
  const cat = CATEGORIES.find(c => c.id === id);
  return cat ? cat.icon : Layers;
};

export const getCategoryColor = (id: string) => {
  const cat = CATEGORIES.find(c => c.id === id);
  return cat ? cat.color : '#8E8E93';
};
