# SmartSlot - AI-Based Delivery Slot Management System

SmartSlot is an innovative AI-driven system designed for efficient delivery slot management, optimizing delivery operations and enhancing customer satisfaction. By team SmartSlot

## Live Website
https://smartslot.vercel.app/

## Introduction

SmartSlot leverages artificial intelligence to streamline the process of managing delivery slots. It helps logistics companies optimize their delivery operations and improve customer satisfaction by ensuring timely and efficient deliveries.

## Features

- AI-driven delivery slot management
- Optimization of delivery operations
- Enhanced customer satisfaction
- Easy integration with existing systems

## Installation

To install and set up the project, follow these steps:

1. Clone the repository:
    ```sh
    git clone https://github.com/aadarsharma/SmartSlot.git
    ```
2. Navigate to the project directory:
    ```sh
    cd SmartSlot
    ```
3. Install the dependencies:
    ```sh
    npm install
    ```

## Configuration

Copy `.env.example` to `.env` and fill in the values. `.env` is ignored by git.

## Usage

To start the development server, run:
```sh
npm run dev
```

The Next.js API routes are in `app/api`. `GET /api/booking`, `POST /api/sms` and `POST /api/email` require an `x-api-key` header matching `INTERNAL_API_KEY`.

## Prediction service (optional)

The Flask service in `backend` predicts delivery time. The web app does not call it yet. It needs Python 3.11:
```sh
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

- `POST /predict` returns the predicted time and open slots for `Date` (defaults to today).
- `POST /book` reserves a slot. Reservations are held in memory and are lost on restart.
- The holiday list in `app.py` covers 2024 only.

## Credits

Based on the team project [codewithdinesh/SIH_1761_CodexGigas](https://github.com/codewithdinesh/SIH_1761_CodexGigas).

## Team SmartSlot
1. Dinesh Rathod
2. Mayank Mehta
3. Shravani Shalgar
4. Eshan Deosatwar
5. Aadarsh Sharma
6. Om Shirude
