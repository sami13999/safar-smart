import api from './api';
import { ENDPOINTS } from '../constants/config';
import { Listing } from '../types';

export const exploreService = {
  // Fetch Hotels/Restaurants
  // Note: We use string manipulation to navigate from /trips/ base to /listings/
  // Better practice: Add LISTINGS to ENDPOINTS in config.ts, but this works for now.
  async getListings(type: string = 'all') {
    // Assuming ENDPOINTS.TRIPS.BASE is something like 'http://.../api/trips/'
    // We want 'http://.../api/listings/'
    const baseUrl = ENDPOINTS.TRIPS.BASE.replace('trips/', '');
    const response = await api.get<Listing[]>(`${baseUrl}listings/?type=${type}`);
    return response.data;
  },

  // Make a Booking
  async bookPlace(listingId: number) {
    const baseUrl = ENDPOINTS.TRIPS.BASE.replace('trips/', '');
    const response = await api.post(`${baseUrl}bookings/create/`, {
        listing_id: listingId
    });
    return response.data;
  }
};