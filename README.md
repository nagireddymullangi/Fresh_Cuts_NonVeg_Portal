# FreshCuts — Licious-Inspired Fresh Meat & Seafood Platform

End-to-end full-stack web application built with **Java 17 (Spring Boot 3)**, **React 18 (Vite + Tailwind CSS)**, and **MySQL 8**, inspired by [Licious](https://www.licious.in/).

## Tech Stack
- **Backend:** Java 17, Spring Boot 3.3.5, Spring Data JPA, Spring Security (JWT), MySQL Connector/J
- **Frontend:** React 18, React Router 6, Tailwind CSS, Lucide Icons, Axios
- **Database:** MySQL 8 (`freshcuts_db`)

## Key Features & Domain Fields
- **All 10 Licious-style Categories:** Chicken, Mutton, Fish & Seafood, Ready to Cook, Kebab & Starters, Spreads, Eggs, Cold Cuts, Biryani & Combos, Plant Based (UnCrave).
- **Rich Meat/Seafood Product Model:**
  - Gross Weight vs. Net Weight transparency (`grossWeightGrams`, `netWeightGrams`, `weightLabel`)
  - Pack metadata (`piecesCount`, `servesCount`, `boneType`, `cutType`, `spiceLevel`, `prepTimeMinutes`)
  - Pricing & Discounts (`mrp`, `sellingPrice`, `discountPercent`)
  - Delivery (`deliveryEtaMinutes`, `expressDelivery`, `deliverySlotLabel`)
  - Nutrition per 100g (`caloriesPer100g`, `proteinGrams`, `fatGrams`, `carbsGrams`)
  - Culinary details (`sourcingInfo`, `storageInstructions`, `cookingTips`, `ingredients`, `cutDescription`)
  - Quality & Compliance (`isHalalCertified`, `isColdChainVerified`, `rating`, `reviewCount`, `stockQuantity`)
- **Pincode Serviceability & Slot Picker:** Dynamic location modal checking MySQL `serviceable_zones` (Bengaluru, Mumbai, New Delhi, Gurugram, Hyderabad, Chennai, Pune).
- **Guest & Logged-In Cart Sync:** Local cart seamlessly merges with MySQL `cart_items` on login, with free-delivery progress bar and promo codes (`FIRSTMEAT`, `FRESH15`, `FLAT100`, `SEAFOOD75`).
- **Checkout & Cold-Chain Order Tracking:** Saved addresses CRUD, payment modes (UPI, Card, Wallet, COD), and 5-step live order status pipeline.
- **Admin Console:** Manage orders (live status updates), categories, and full product CRUD.
- **Mobile-First Compatibility:** Sticky bottom navigation bar on mobile, swipeable category pills, mobile filter bottom-sheet, and slide-over cart drawer.

## Quick Start

### 1. MySQL Setup
Ensure MySQL 8 is running. Optionally run `database/schema.sql`, or simply start the Spring Boot backend with your MySQL credentials—it creates `freshcuts_db` automatically and seeds all categories, 31+ products, zones, coupons, and demo accounts.

Set environment variables (see `.env.example`):
```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```

### 2. Run Backend (Java 17)
```powershell
cd backend
$env:JAVA_HOME="C:\Program Files\Java\jdk-17"
mvn spring-boot:run
```

### 3. Run Frontend (React)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Demo Accounts
- **Customer:** `aarav@freshcuts.in` / `Fresh@123`
- **Admin:** `admin@freshcuts.in` / `Admin@123`
