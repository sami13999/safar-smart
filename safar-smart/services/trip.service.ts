import api from "./api";
import { ENDPOINTS } from "../constants/config";
import { Trip, NewTripData, ItineraryItem } from "../types";

// Define Interfaces for Expenses & Settlement
export interface ExpenseItem {
  id: number;
  description: string;
  amount: string;
  currency: string;
  paid_by: { id: number; username: string };
  date: string;
}

export interface Settlement {
  payer: { id: number; username: string };
  payee: { id: number; username: string };
  amount: number;
  currency: string;
}

// Define Interface for Chat Response
export interface ChatResponse {
  response: string;
  timestamp: string;
}

export const tripService = {
  // --- 1. TRIP MANAGEMENT ---

  async getMyTrips(): Promise<Trip[]> {
    const response = await api.get<Trip[]>(ENDPOINTS.TRIPS.BASE);
    return response.data;
  },

  async getTripDetails(tripId: number): Promise<Trip> {
    const response = await api.get<Trip>(`${ENDPOINTS.TRIPS.BASE}${tripId}/`);
    return response.data;
  },

  async createTrip(data: NewTripData): Promise<Trip> {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("start_date", data.start_date);
    formData.append("end_date", data.end_date);

    if (data.image) {
      // @ts-ignore: React Native FormData syntax
      formData.append("image", {
        uri: data.image,
        name: "trip_image.jpg",
        type: "image/jpeg",
      });
    }

    const response = await api.post<Trip>(ENDPOINTS.TRIPS.BASE, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  async updateTrip(tripId: number, data: Partial<NewTripData>): Promise<Trip> {
    const response = await api.patch<Trip>(
      `${ENDPOINTS.TRIPS.BASE}${tripId}/`,
      data
    );
    return response.data;
  },

  async leaveTrip(tripId: number): Promise<void> {
    // Ensure URL matches backend: /api/trips/{id}/leave/
    await api.post(`${ENDPOINTS.TRIPS.BASE}${tripId}/leave/`);
  },

  // --- 2. MEMBERS ---

  async addMember(tripId: number, email: string): Promise<Trip> {
    const response = await api.post<Trip>(
      `${ENDPOINTS.TRIPS.BASE}${tripId}/members/`,
      { email }
    );
    return response.data;
  },

  async removeMember(tripId: number, userId: number): Promise<Trip> {
    const response = await api.delete<Trip>(
      `${ENDPOINTS.TRIPS.BASE}${tripId}/members/`,
      {
        data: { user_id: userId },
      }
    );
    return response.data;
  },

  // --- 3. ITINERARY ---

  async addItineraryItem(
    tripId: number,
    itemData: any
  ): Promise<ItineraryItem> {
    const url = `${ENDPOINTS.TRIPS.BASE}${tripId}/itinerary/`;
    const payload = {
      location_name: itemData.location_name,
      time: itemData.time,
      notes: itemData.notes || "",
      type: "activity",
    };
    const response = await api.post<ItineraryItem>(url, payload);
    return response.data;
  },

  // --- 4. EXPENSES ---

  async addExpense(
    tripId: number,
    data: { description: string; amount: number; currency: string }
  ): Promise<ExpenseItem> {
    const response = await api.post<ExpenseItem>(
      `${ENDPOINTS.TRIPS.BASE}${tripId}/expenses/`,
      data
    );
    return response.data;
  },

  async getSettlement(tripId: number): Promise<Settlement[]> {
    const response = await api.get<Settlement[]>(
      `${ENDPOINTS.TRIPS.BASE}${tripId}/settlement/`
    );
    return response.data;
  },

  // --- 5. AI CHAT ---

  async sendChatMessage(
    tripId: number,
    message: string
  ): Promise<ChatResponse> {
    const response = await api.post<ChatResponse>(
      `${ENDPOINTS.TRIPS.BASE}${tripId}/chat/`,
      { message }
    );
    return response.data;
  },
};
