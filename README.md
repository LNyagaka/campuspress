# CampusPress - Campus Printing & Merch Ordering App

A full-stack web application built with **Python (Flask)**, **SQLite**, and **React** using **JWT Authentication**.

## Features
- **Student Role:** Register, log in, browse printable items, and place custom print orders.
- **Admin Role:** Add new stock items, update stock quantities, delete items, and mark orders as **Ready for Pickup**.

## Test Logins
- **Admin:** `admin@campus.com` / `admin123`
- **Student:** `student@campus.com` / `student123`

## How to Run Locally
1. **Backend:**
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   python seed.py
   python app.py

2. **Frontend:**
   cd frontend
   npm install
   npm run dev
