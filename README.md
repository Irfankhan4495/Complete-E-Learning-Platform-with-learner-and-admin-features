This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

# E-Learning Platform

A full-featured online learning platform built with **Next.js 14**, **Firebase**, and **Tailwind CSS**.

## Features

### For Learners
- User registration and login
- Browse and search courses by subject, level, and location
- View detailed course information
- Enroll in courses with simulated payment
- View current and past enrollments
- Withdraw from courses
- Interactive map to find course providers
- Access course content (text, video, downloadable resources)

### For Administrators
- Secure admin dashboard
- Create, edit, and delete courses
- View all registered users
- Manage course enrollments
- View platform statistics

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Authentication**: Firebase Auth
- **Database**: Firebase Firestore
- **Styling**: Tailwind CSS
- **Maps**: Leaflet with React-Leaflet
- **Icons**: React Icons
- **Notifications**: React Hot Toast

## Installation

### Prerequisites
- Node.js 18+ installed
- Firebase account

### Setup Steps

1. Clone the repository

```bash
git clone <repository-url>
cd e-learning-platform
```

2. Install dependencies

```bash
npm install
```

3. Create a `.env.local` file in the root directory with the following configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCWB20ach9OCbtgB6Q-PrJNBbvHTuNnr9o
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=e-learning-platform-d08a3.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=e-learning-platform-d08a3
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=e-learning-platform-d08a3.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1077815095553
NEXT_PUBLIC_FIREBASE_APP_ID=1:1077815095553:web:c3d32fd03ad74e8faf2b00
```

## Test Credentials

### Admin Account
- **Email:** `admin@elearning.com`
- **Password:** `admin123`

### Learner Account
- **Email:** `learner@test.com`
- **Password:** `learner123`

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [Next.js GitHub Repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
