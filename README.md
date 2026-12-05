<p align="center">
  <img src="public/logo.png" alt="SmartSlot" width="520">
</p>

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
- An operations dashboard at `/ops`: run sheet by date, search, load per window, directions, status updates and CSV export
- A command menu (⌘K or Ctrl+K) and light and dark themes
- A chosen delivery date and window, with live availability and a capacity limit per window
- Rescheduling of date and window until the parcel is out for delivery
- Delivery instructions from the recipient, such as leaving the parcel with a neighbour
- Printable shipping labels with a QR code
- A "My Deliveries" list of bookings made in the same browser
- Optional emails to the recipient with the tracking link, on booking and rescheduling
- Sharing of tracking links through your SMS or email app
- An experimental delivery time estimate on the operations dashboard, from a linear regression model

## Screenshots

All data shown is made up.

### Pick a date and window, with live availability

<img src="docs/screenshots/booking.png" alt="Delivery date and window picker showing places left" width="600">

### Track, reschedule and leave instructions

<img src="docs/screenshots/tracking.png" alt="Tracking page with progress, route map, rescheduling and sharing" width="800">

### Operations dashboard

<img src="docs/screenshots/operations.png" alt="Operations dashboard with filters, counts and load per delivery window" width="800">

| Shipping label | My deliveries on a phone |
|---|---|
| <img src="docs/screenshots/label.png" alt="Printable shipping label with QR code" width="420"> | <img src="docs/screenshots/mobile-deliveries.png" alt="My Deliveries on a phone" width="220"> |

### Dark mode

<img src="docs/screenshots/home-dark.png" alt="Home page in dark mode" width="800">

## Tech stack

Next.js 14, React 18, Tailwind CSS, MongoDB with Mongoose, Leaflet with OpenStreetMap, Nodemailer. The whole backend runs as Next.js API routes.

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
| `SLOT_CAPACITY` | Optional: parcels per delivery window per day (default 10) |

## API

| Route | Purpose | Auth |
|---|---|---|
| `POST /api/booking` | Create a booking | None |
| `GET /api/booking` | List all bookings | `x-api-key` |
| `GET /api/track/:trackingNumber` | Tracking details | Tracking number |
| `GET /api/slots?date=YYYY-MM-DD` | Places left in each window | None |
| `POST /api/reschedule` | Change the delivery date and window | Tracking number |
| `POST /api/predict` | Estimated delivery time and open windows | None |
| `POST /api/instructions` | Save delivery instructions | Tracking number |
| `POST /api/cancel` | Cancel a booking | Tracking number |
| `GET`, `PATCH /api/ops` | List parcels and update their status | `x-api-key` |
| `POST /api/email` | Send an SMS through an email gateway | `x-api-key` |

## Delivery time model

`lib/deliveryModel.js` is a JavaScript port of the team's original scikit-learn linear regression. Example request for `POST /api/predict`:

```json
{
  "Agent_Rating": 4.9, "traffic_numeric": 3, "Weather": "windy", "Vehicle": "motorcycle", "Area": "Urban",
  "Pickup_lat": 18.4915, "Pickup_long": 73.8217, "Delivery_lat": 18.5109, "Delivery_long": 73.795,
  "Date": "YYYY-MM-DD"
}
```

`Date` is optional and defaults to today. The response has `prediction` (minutes), `date` and the open `slots`.

## Limitations

- There are no user accounts. Anyone with a tracking number can view that booking and change its delivery window.
- Booking creation is not rate limited. Emails are capped per recipient and per day.
- The delivery time model is experimental and has not been validated against real parcel data. Holidays are not taken into account.

## Credits

Based on the team project [codewithdinesh/SIH_1761_CodexGigas](https://github.com/codewithdinesh/SIH_1761_CodexGigas) by team SmartSlot:

Dinesh Rathod, Mayank Mehta, Shravani Shalgar, Eshan Deosatwar, Aadarsh Sharma and Om Shirude.
