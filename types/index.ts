export type Role = 'club' | 'athlete' | 'coach';
export interface Facility { id: number; name: string; type: 'Gym' | 'Pool'; city: string; rating: number; services: string[]; verified?: boolean }
export interface Athlete { id: number; name: string; goal: string; progress: number; status: 'pending' | 'active' | 'rejected'; coach?: string }
export interface Exercise { id: number; name: string; muscles: string; detail: string; done: boolean }
export interface Meal { name: string; food: string; kcal: number }
export interface Message { from: 'coach' | 'athlete'; text: string }
export interface Data { facilities: Facility[]; athletes: Athlete[]; coaches: string[]; exercises: Exercise[]; meals: Meal[]; messages: Message[]; reviews: { rating: number; text: string }[] }
