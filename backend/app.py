import os
import pickle
import threading
from flask import Flask, request, jsonify
from datetime import datetime, timedelta
import pandas as pd
import math
# Initialize the Flask app
app = Flask(__name__)


HOLIDAYS = [
    '2024-01-01',  # New Year's Day
    '2024-01-26',  # Republic Day (India)
    '2024-03-25',  # Holi
    '2024-04-10',  # Ram Navami
    '2024-04-14',  # Dr. Ambedkar Jayanti
    '2024-05-01',  # Maharashtra Day
    '2024-08-15',  # Independence Day (India)
    '2024-10-02',  # Gandhi Jayanti
    '2024-10-23',  # Dussehra
    '2024-11-01',  # Diwali
    '2024-11-02',  # Govardhan Puja
    '2024-11-04',  # Bhai Dooj
    '2024-12-25',  # Christmas
]


def haversine(lat1, lon1, lat2, lon2):
    # Convert latitude and longitude from degrees to radians
    lat1 = math.radians(lat1)
    lon1 = math.radians(lon1)
    lat2 = math.radians(lat2)
    lon2 = math.radians(lon2)

    # Haversine formula
    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = math.sin(dlat / 2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2)**2
    c = 2 * math.asin(math.sqrt(a))

    # Radius of Earth in kilometers
    r = 6371
    return c * r
# Load the pre-trained model from the pickle file
MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'finalized_model.pkl')
with open(MODEL_PATH, 'rb') as model_file:
    model = pickle.load(model_file)

# Define dmin and dmax for scaling Distance
dmin = 1.465067
dmax = 20.969489

# Function to scale the distance feature using MinMax scaling


def scale_distance(distance):
    return (distance - dmin) / (dmax - dmin)


def preprocess_input(data):
    """
    Preprocess the input data for the model:
    - One-hot encodes categorical variables like 'Vehicle' and 'Area'.
    - Returns a DataFrame ready for model input.
    """
    # Define the expected one-hot encoded features
    vehicle_one_hot = {
        'Vehicle_motorcycle': 0,
        'Vehicle_scooter': 0,
        'Vehicle_van': 0
    }

    if data["Vehicle"] == "motorcycle":
        vehicle_one_hot['Vehicle_motorcycle'] = 1
    elif data["Vehicle"] == "scooter":
        vehicle_one_hot['Vehicle_scooter'] = 1
    elif data["Vehicle"] == "van":
        vehicle_one_hot['Vehicle_van'] = 1

    # One-hot encode 'Area'
    area_one_hot = {
        'Area_Metropolitian': 0,
        'Area_Other': 0,
        'Area_Semi-Urban': 0,
        'Area_Urban': 0
    }

    if data["Area"] == "Metropolitian":
        area_one_hot['Area_Metropolitian'] = 1
    elif data["Area"] == "Semi-Urban":
        area_one_hot['Area_Semi-Urban'] = 1
    elif data["Area"] == "Urban":
        area_one_hot['Area_Urban'] = 1
    elif data["Area"] == "Other":
        area_one_hot['Area_Other'] = 1

    # Get current datetime
    now = datetime.now()

    # Convert Weather to binary
    data['Weather'] = 1 if str(data['Weather']).strip().lower() == 'windy' else 0
    data["Distance"] = haversine(data['Pickup_lat'],data['Pickup_long'],data['Delivery_lat'],data['Delivery_long'])
    # Scale the Distance feature
    data["Distance"] = scale_distance(data["Distance"])

    # Combine all features into a final dictionary
    final_data = {
        "Agent_Rating": data["Agent_Rating"],
        "Distance": data["Distance"],
        'Order_month': now.month,
        'Order_day': now.day,
        'Order_dow': now.weekday(),
        'Order_Hour': now.hour,
        "traffic_numeric": data["traffic_numeric"],
        "Weather_Windy": data["Weather"],
    }

    # Add one-hot encoded variables
    final_data.update(vehicle_one_hot)
    final_data.update(area_one_hot)

    # Convert to DataFrame to match the model input format
    feature_df = pd.DataFrame([final_data])

    # Ensure the DataFrame has all columns required by the model
    expected_columns = [
        "Agent_Rating", "Distance", "Order_month", "Order_day", "Order_dow", 
        "Order_Hour", "traffic_numeric", "Weather_Windy", 
        'Vehicle_motorcycle', 'Vehicle_scooter', 'Vehicle_van',
        'Area_Metropolitian', 'Area_Other', 'Area_Semi-Urban', 'Area_Urban'
    ]

    # Add any missing columns with 0 values
    for col in expected_columns:
        if col not in feature_df.columns:
            feature_df[col] = 0

    feature_df = feature_df[expected_columns]  # Ensure the order of columns matches the model's expected input
    return feature_df


class BookingSystem:
    def __init__(self):
        self.time_slots = self.generate_time_slots()
        self.max_bookings_per_day = 100
        self.max_bookings_per_slot = 25
        self.bookings = {}  # {date: {time_slot: bookings_count}}
        self.delivery_details = {}  # {date: {time_slot: [{booking_id, est_delivery_time}]}}
        self.booking_id_counter = 1


    def generate_time_slots(self):
        """Generate time slots between 10 AM and 6 PM"""
        slots = []
        start_time = datetime.strptime("10:00", "%H:%M")
        end_time = datetime.strptime("18:00", "%H:%M")
        slot_duration = timedelta(hours=2)

        while start_time < end_time:
            end_slot = start_time + slot_duration
            slots.append(f"{start_time.strftime('%H:%M')} - {end_slot.strftime('%H:%M')}")
            start_time = end_slot
        return slots

    def is_holiday(self, date):
        """Check if the provided date is a holiday"""
        return date.strftime('%Y-%m-%d') in HOLIDAYS

    def available_slots(self, date, est_delivery_time=0):
        """
        Return available slots for the given date, excluding slots based on estimated delivery time.
        The first slot is unavailable if est_delivery_time > 2 hours, the second if > 4 hours, etc.
        """
        if self.is_holiday(date):
            return []

        date_str = date.strftime('%Y-%m-%d')
        if date_str not in self.bookings:
            self.bookings[date_str] = {slot: 0 for slot in self.time_slots}
            self.delivery_details[date_str] = {slot: [] for slot in self.time_slots}

        # Calculate how many slots to block based on delivery time (2 hours per slot)
        slots_to_block = est_delivery_time // 2

        available_slots = [
            slot for index, slot in enumerate(self.time_slots)
            if self.bookings[date_str][slot] < self.max_bookings_per_slot and index >= slots_to_block
        ]

        return available_slots

    def make_booking(self, date, slot, est_delivery_time):
        """Make a booking for a specific time slot on a given date, with an estimated delivery time"""
        date_str = date.strftime('%Y-%m-%d')
        # Check if it's a holiday
        if self.is_holiday(date):
            print(f"Cannot make a booking on {date_str}. It's a holiday!")
            return False

        # Ensure the time slot exists and has availability
        if slot not in self.bookings[date_str]:
            print(f"Invalid time slot {slot}.")
            return False

        if self.bookings[date_str][slot] >= self.max_bookings_per_slot:
            print(f"Time slot {slot} is fully booked!")
            return False

        # Check if the day has reached maximum bookings
        total_bookings = sum(self.bookings[date_str].values())
        if total_bookings >= self.max_bookings_per_day:
            print(f"Cannot make more than {self.max_bookings_per_day} bookings on {date_str}.")
            return False

        # Make the booking
        self.bookings[date_str][slot] += 1

        # Add the booking with estimated delivery time
        booking_id = self.booking_id_counter
        self.booking_id_counter += 1

        self.delivery_details[date_str][slot].append({
            'booking_id': booking_id,
            'est_delivery_time': est_delivery_time
        })

        print(f"Booking confirmed for {date_str} in the {slot} slot.")
        print(f"Booking ID: {booking_id}, Estimated Delivery Time: {est_delivery_time} hours.")
        return True


# Shared across requests so capacity limits apply. Held in memory: a restart clears it,
# and multiple worker processes would each keep their own counts.
booking_system = BookingSystem()
booking_lock = threading.Lock()


def parse_date(value):
    """Parse a YYYY-MM-DD string, defaulting to today."""
    if value is None:
        return datetime.combine(datetime.now().date(), datetime.min.time())
    try:
        return datetime.strptime(value, '%Y-%m-%d')
    except (TypeError, ValueError):
        raise ValueError("Date must be in YYYY-MM-DD format")


# Predict delivery time and list open slots. Does not reserve anything.
@app.route('/predict', methods=['POST'])


def predict():
    if not request.is_json:
        return jsonify({"error": "Invalid input format. Expected JSON data."}), 400

    data = request.get_json()

    try:
        booking_date = parse_date(data.get('Date'))
        prediction = model.predict(preprocess_input(data))
        est_delivery_time = float(prediction[0]) / 60
        with booking_lock:
            slots = booking_system.available_slots(booking_date, est_delivery_time)
        return jsonify({
            'prediction': prediction.tolist(),
            'date': booking_date.strftime('%Y-%m-%d'),
            'slots': slots,
        })

    except KeyError as e:
        return jsonify({"error": f"Missing key in input data: {str(e)}"}), 400
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception:
        app.logger.exception("Prediction failed")
        return jsonify({"error": "Prediction failed"}), 500


# Reserve a slot: {"Date": "YYYY-MM-DD", "slot": "10:00 - 12:00", "est_delivery_time": hours}
@app.route('/book', methods=['POST'])


def book():
    data = request.get_json(silent=True) or {}
    try:
        booking_date = parse_date(data.get('Date'))
        slot = data['slot']
        est_delivery_time = float(data['est_delivery_time'])
    except KeyError as e:
        return jsonify({"error": f"Missing key in input data: {str(e)}"}), 400
    except (TypeError, ValueError) as e:
        return jsonify({"error": str(e)}), 400

    with booking_lock:
        open_slots = booking_system.available_slots(booking_date, est_delivery_time)
        if slot not in open_slots or not booking_system.make_booking(booking_date, slot, est_delivery_time):
            return jsonify({"error": "Slot is not available"}), 409

    return jsonify({"success": True, "date": booking_date.strftime('%Y-%m-%d'), "slot": slot}), 201


# Default route to check if the API is running
@app.route('/')


def index():
    return "Delivery Time Prediction API is running!"


# Run the Flask app
if __name__ == "__main__":
    app.run(debug=os.environ.get('FLASK_DEBUG') == '1')
