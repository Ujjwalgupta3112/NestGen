# NestGen — Smart Real Estate Management Platform

A full-stack real estate management web application built with the MERN stack, featuring dedicated portals for **Buyers**, **Sellers**, and **Administrators**.

## Features

- **Authentication & Authorization:** User registration, login, email verification, forgot/reset password flow, and role-based protected routes.
- **Buyer Portal:** Browse and filter properties, view detailed property galleries, manage wishlists, send inquiries, and chat with sellers.
- **Seller Portal:** Add, edit, and manage property listings, track pending approval status, and view seller dashboard metrics.
- **Admin Dashboard:** Approve/reject seller requests, moderate users (block/unblock), manage properties, inquiries, and contact submissions, plus system logs, database backups, and site settings.
- **Media & Email:** Property image uploads via **Cloudinary** and transactional emails via **Brevo**.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Context API
- **Backend:** Node.js, Express.js, REST API
- **Database:** MongoDB Atlas (Mongoose)
- **Services:** Cloudinary (image storage), Brevo (email service)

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
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md