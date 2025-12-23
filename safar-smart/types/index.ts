export interface Traveler {
  id: number;
  username: string;
  email: string;
  avatar?: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  preferred_language: 'en' | 'ur';
  travel_style: 'budget' | 'luxury' | 'adventure' | 'relax';
  avatar?: string;
  achievements: {
    trips_completed: number;
    kilometers_traveled: number;
    countries_visited: number;
  };
}

export interface Listing {
  id: number;
  title: string;
  type: 'hotel' | 'food' | 'activity';
  description: string;
  price: string;
  rating: number;
  latitude: number;
  longitude: number;
  image?: string;
  is_sponsored: boolean;
}

export interface Trip {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  is_completed: boolean;
  members: Traveler[]; 
  itinerary: any[]; 
  created_at: string;
  expenses?: any[];       
  image?: string; 
}