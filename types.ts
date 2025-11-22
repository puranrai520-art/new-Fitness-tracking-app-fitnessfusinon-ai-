
export enum ActivityType {
  RUNNING = 'Running',
  CYCLING = 'Cycling',
  WEIGHTLIFTING = 'Weightlifting',
  YOGA = 'Yoga',
  HIIT = 'HIIT',
  SWIMMING = 'Swimming',
  OTHER = 'Other'
}

export interface Workout {
  id: string;
  type: ActivityType;
  durationMinutes: number;
  caloriesBurned: number;
  date: string;
  notes?: string;
  intensity: 'Low' | 'Medium' | 'High';
}

export interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
  imageUrl?: string;
}

export interface SleepSession {
  id: string;
  date: string;
  durationHours: number;
  quality: 'Poor' | 'Fair' | 'Good' | 'Excellent';
  bedTime: string;
  wakeTime: string;
}

export interface UserProfile {
  name: string;
  age: number;
  weight: number; // kg
  height: number; // cm
  gender: 'Male' | 'Female' | 'Other';
  goal: 'Weight Loss' | 'Muscle Gain' | 'Maintenance' | 'Endurance';
  activityLevel: 'Sedentary' | 'Light' | 'Moderate' | 'Active';
  bmi?: number;
  avatar?: string; // Base64 or URL
}

export interface DailyStats {
  steps: number;
  stepGoal: number;
  caloriesBurned: number; // BMR + Activity
  caloriesTarget: number; // Goal dependent
  caloriesConsumed: number;
  activeMinutes: number;
  waterIntake: number; // ml (Actual)
  waterGoal: number; // ml (Target)
  sleepDuration: number; // hours
  proteinConsumed: number;
  carbsConsumed: number;
  fatConsumed: number;
}

export interface AIPlan {
  planName: string;
  durationWeeks: number;
  schedule: {
    day: string;
    workout: string;
    duration: string;
  }[];
}

export interface ConnectedDevice {
  id: string;
  name: string;
  type: 'Wearable' | 'App';
  status: 'Connected' | 'Disconnected' | 'Syncing';
  lastSync?: string;
  iconName: string; // mapped in UI
  description: string;
  integrationSteps: string[];
  batteryLevel?: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  timestamp: number;
}
