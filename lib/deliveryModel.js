import { distanceKm } from '@/lib/geo';

// Linear regression ported from the project's original scikit-learn model.
const INTERCEPT = 296.0411714414796;
const WEIGHTS = {
    Agent_Rating: -44.16489186420392,
    Distance: 39.43591772560766,
    Order_month: -0.8820603882503274,
    Order_day: 0.009190796956756841,
    Order_dow: -0.014313272525550147,
    Order_Hour: -0.6268643647592995,
    traffic_numeric: 12.491274334068269,
    Weather_Windy: 0.5978039410201255,
    Vehicle_motorcycle: 0.16864471492574326,
    Vehicle_scooter: 0.3593671874296498,
    Vehicle_van: -0.5280119023553738,
    Area_Metropolitian: -0.04923241655084587, // spelled as in the training data
    Area_Other: 2.697235471386716,
    'Area_Semi-Urban': -3.419998245705185,
    Area_Urban: 0.7719951908693126,
};

// Range used to scale distance (km) when the model was trained.
const DISTANCE_MIN = 1.465067;
const DISTANCE_MAX = 20.969489;

export const VEHICLES = ['motorcycle', 'scooter', 'van'];
export const AREAS = ['Urban', 'Semi-Urban', 'Metropolitian', 'Other'];

// Estimated delivery time in minutes for an order placed at `at` (read in Indian time).
export function predictMinutes({ rating, pickup, delivery, traffic, windy, vehicle, area }, at = new Date()) {
    const local = new Date(at.getTime() + 5.5 * 60 * 60 * 1000);
    const features = {
        Agent_Rating: rating,
        Distance: (distanceKm(pickup, delivery) - DISTANCE_MIN) / (DISTANCE_MAX - DISTANCE_MIN),
        Order_month: local.getUTCMonth() + 1,
        Order_day: local.getUTCDate(),
        Order_dow: (local.getUTCDay() + 6) % 7, // Monday is 0
        Order_Hour: local.getUTCHours(),
        traffic_numeric: traffic,
        Weather_Windy: windy ? 1 : 0,
    };
    if (VEHICLES.includes(vehicle)) features[`Vehicle_${vehicle}`] = 1;
    if (AREAS.includes(area)) features[`Area_${area}`] = 1;

    return Object.entries(features).reduce((sum, [name, value]) => sum + WEIGHTS[name] * value, INTERCEPT);
}
