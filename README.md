# NestGen — Smart Real Estate Management Platform

A full-stack real estate management web application built with the MERN stack, featuring dedicated portals for **Buyers**, **Sellers**, and **Administrators**.

- **Live Demo:** https://nestgen-estates.vercel.app (legacy `nestgen-chi.vercel.app` redirects via 307)

## Features

- **Authentication & Authorization:** User registration, login, email verification, forgot/reset password flow, and role-based protected routes.
- **Buyer Portal:** Browse and filter properties, view detailed property galleries, manage wishlists, send inquiries, and chat with sellers.
- **Seller Portal:** Add, edit, and manage property listings, track pending approval status, and view seller dashboard metrics.
- **Admin Dashboard:** Approve/reject seller requests, moderate users (block/unblock), manage properties, inquiries, and contact submissions, plus system logs, database backups, and site settings.
- **Responsive UI & Media:** Mobile-friendly admin views/modals, property image uploads via **Cloudinary**, and transactional emails via **Brevo**.
- **SEO & Routing:** SPA rewrite rules (`vercel.json`), canonical `robots.txt` and `sitemap.xml`, Open Graph/page metadata in `index.html`, and Google Search Console ownership verification.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Context API
- **Backend:** Node.js, Express.js, REST API (Socket.IO / real-time messaging support)
- **Database:** MongoDB Atlas (Mongoose)
- **Services:** Cloudinary (image storage), Brevo (email service)
- **Hosting:** Vercel (frontend), Render (backend API)

## Project Structure

```text
NestGen/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── google8ee5ab55112ad7fa.html
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── index.html
│   ├── vercel.json
│   └── package.json
├── .gitignore
└── README.md