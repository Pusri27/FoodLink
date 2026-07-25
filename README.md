# 🥗 FoodLink — Surplus Food Redistribution Platform

[![React](https://img.shields.io/badge/React-18.3-blue.svg?logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF.svg?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E.svg?logo=supabase)](https://supabase.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg?logo=docker)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**FoodLink** is a modern, full-stack web application designed to bridge the gap between excess food providers (restaurants, supermarkets, catering services, individuals) and organizations or communities in need (orphanages, shelters, community centers). By providing a seamless, real-time marketplace and logistics system, FoodLink actively reduces food waste while fighting hunger.

---

## ✨ Key Features

- 🍲 **Food Donation Marketplace**  
  Donors can list surplus food items with details such as expiry dates, quantity, dietary tags, pickup windows, and location coordinates.

- 🏢 **Multi-Role User Ecosystem**  
  - **Donors**: Manage inventory, post new donations, view distribution analytics, track impact metrics.
  - **Recipients**: Browse available local donations, filter by dietary requirements, request food claims, and arrange pickups.
  - **Administrators**: Verify donor/recipient registrations, manage user permissions, monitor platform security, and audit platform activities.

- 🤖 **AI-Powered Assistance**  
  Integrated AI capabilities (powered by OpenRouter) providing intelligent food description formatting, shelf-life estimation, and smart recommendations.

- 📍 **Location & Route Insights**  
  Interactive geographical previews to match nearby food donors with recipient destinations efficiently.

- 📊 **Real-time Impact Analytics**  
  Track total kilograms of food saved, meals served, CO₂ emissions prevented, and community outreach reach.

- 🔒 **Verification & Security System**  
  Built-in registration verification workflow (including custom document submission and admin manual/automated audit status) to ensure food safety and trust.

---

## 🛠️ Tech Stack

| Domain | Technology / Tool |
| :--- | :--- |
| **Frontend Framework** | React 18 (JSX), Vite |
| **Styling & UI** | Tailwind CSS, PostCSS, Autoprefixer |
| **Backend & Database** | Supabase (PostgreSQL, Realtime Subscriptions, Row Level Security) |
| **Authentication** | Supabase Auth (JWT, Role-based Access Control) |
| **AI Integration** | OpenRouter API |
| **Containerization** | Docker, Nginx (Alpine-based Multi-Stage Build) |
| **Monorepo Manager** | npm workspaces |

---

## 📁 Repository Structure

```text
FoodLink/
├── apps/
│   └── web/                # React + Vite Frontend Application
│       ├── src/
│       │   ├── components/  # Reusable UI & Navigation components
│       │   ├── pages/       # Page views (Dashboard, Marketplace, Admin, Auth)
│       │   ├── index.css    # Global Tailwind CSS configuration
│       │   └── main.jsx     # Application Entry point
│       ├── package.json    # App-level dependencies & scripts
│       └── vite.config.js  # Vite build configuration
├── supabase/
│   └── sql/                # SQL Schema migrations & admin setup scripts
├── Dockerfile              # Production multi-stage Docker build
├── docker-compose.yml      # Docker Compose configuration
├── nginx.conf              # Nginx web server config for Docker build
├── vercel.json             # Vercel deployment routing configuration
└── package.json            # Root workspace package configuration
```

---

## 🚀 Quick Start Guide

### Prerequisites
Make sure you have the following installed on your machine:
- **Node.js** (`>= 18.x`)
- **npm** (`>= 9.x`)
- *(Optional)* **Docker & Docker Compose**

---

### 1. Local Development Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/Pusri27/FoodLink.git
   cd FoodLink
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**  
   Copy `.env.example` to `.env` in the root directory:
   ```bash
   cp .env.example .env
   ```
   Fill in your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-supabase-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   VITE_OPENROUTER_API_KEY=your-openrouter-api-key
   VITE_OPENROUTER_MODEL=openai/gpt-4o-mini
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

---

### 2. Docker Setup

To run FoodLink in an isolated production-ready Docker container using Nginx:

```bash
# Build and run with Docker Compose
docker-compose up --build -d
```
Access the application at `http://localhost:8080`.

---

## 📊 Database Setup (Supabase)

1. Create a new project in [Supabase](https://supabase.com).
2. Execute the database scripts located in `supabase/sql/` to initialize:
   - Tables (`donations`, `claims`, `users_profile`, etc.)
   - Row Level Security (RLS) policies
   - Admin account initialization script (`admin_creation.sql`)

---

## 📜 Scripts Overview

- `npm run dev`: Starts the local Vite development server for `apps/web`.
- `npm run build`: Bundles the application for production.
- `npm run preview`: Locally previews the production build.

---

## 👥 Contributors

Special thanks to the core engineering team behind this project:

| Contributor | Role & Responsibilities | GitHub Profile |
| :---: | :--- | :---: |
| <img src="https://github.com/Pusri27.png" width="50" style="border-radius:50%"> | **Full-Stack Engineer, UI/UX Designer & AI Integration**<br><sub>Initial UI/UX design, AI module integration, and full-stack development.</sub> | [@Pusri27](https://github.com/Pusri27) |
| <img src="https://github.com/kariina38.png" width="50" style="border-radius:50%"> | **Full-Stack Developer**<br><sub>Full-stack feature development and core application logic.</sub> | [@kariina38](https://github.com/kariina38) |
| <img src="https://github.com/jjaehn.png" width="50" style="border-radius:50%"> | **Full-Stack Developer**<br><sub>Full-stack feature development and system workflows.</sub> | [@jjaehn](https://github.com/jjaehn) |

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
