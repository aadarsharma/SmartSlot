# SmartSlot

Book a parcel, choose a two-hour delivery window, and change it if plans change.

**Live site:** https://smartslot-dun.vercel.app

SmartSlot is a student prototype that explores how to reduce missed postal deliveries. It is not affiliated with India Post.

![Home page](docs/screenshots/home.png)

## Features

- Parcel booking with pickup and delivery locations pinned on a map
- A live tracking page with status, update history, route and distance
- A QR code, copyable link and calendar file for each booking
- Cancellation until the parcel is out for delivery
- An operations dashboard at `/ops` for delivery staff to update statuses
- A command menu (⌘K or Ctrl+K) and light and dark themes
- Rescheduling of the delivery window until the parcel is out for delivery
- A "My Deliveries" list of bookings made in the same browser
- Optional emails to the recipient with the tracking link, on booking and rescheduling
- Sharing of tracking links through your SMS or email app
- An experimental delivery time prediction service (not yet connected to the web app)

| Tracking | Mobile |
|---|---|
| <img src="docs/screenshots/tracking.png" alt="Tracking page" width="560"> | <img src="docs/screenshots/mobile-deliveries.png" alt="My Deliveries on a phone" width="220"> |

## Tech stack

Next.js 14, React 18, Tailwind CSS, MongoDB with Mongoose, Leaflet with OpenStreetMap, Nodemailer, and Flask with scikit-learn for the prediction service.

## Getting started

You need Node.js 22 and a MongoDB database.

```sh
git clone https://github.com/aadarsharma/SmartSlot.git
cd SmartSlot
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Needed for |
|---|---|
| `MONGODB_URI` | Booking and tracking (required) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional: centers the map on a typed address. This key is visible in the browser, so restrict it to your domain. |
| `INTERNAL_API_KEY` | Protected API routes and the `/ops` dashboard |
| `EMAIL`, `PASSWORD`, `BASE_URL` | Booking emails: a Gmail address, its app password and the site address |
| `SMS_GATEWAY_DOMAINS` | Email-to-SMS |

## API

| Route | Purpose | Auth |
|---|---|---|
| `POST /api/booking` | Create a booking | None |
| `GET /api/booking` | List all bookings | `x-api-key` |
| `GET /api/track/:trackingNumber` | Tracking details | Tracking number |
| `POST /api/reschedule` | Change the delivery window | Tracking number |
| `POST /api/cancel` | Cancel a booking | Tracking number |
| `GET`, `PATCH /api/ops` | List parcels and update their status | `x-api-key` |
| `POST /api/email` | Send an SMS through an email gateway | `x-api-key` |

## Prediction service (optional)

The Flask service in `backend` predicts delivery time. It needs Python 3.11.

```sh
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

- `POST /predict` returns the predicted time and open slots for `Date` (defaults to today).
- `POST /book` reserves a slot. Reservations are held in memory and are lost on restart.

## Limitations

- There are no user accounts. Anyone with a tracking number can view that booking and change its delivery window.
- Booking creation is not rate limited. Emails are capped per recipient and per day.
- The prediction service's holiday list covers 2024 only.

## Credits

Based on the team project [codewithdinesh/SIH_1761_CodexGigas](https://github.com/codewithdinesh/SIH_1761_CodexGigas) by team SmartSlot:

Dinesh Rathod, Mayank Mehta, Shravani Shalgar, Eshan Deosatwar, Aadarsh Sharma and Om Shirude.
