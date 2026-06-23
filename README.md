🎟️ BuzzTix — Event Ticket Booking Platform

A full-stack event ticketing application with session-based authentication, seat selection, and an admin dashboard.

🧱 System Design

┌─────────────────────────────────────────────────────────┐
│                        CLIENT                           │
│              React + Tailwind CSS (Vite)                │
│  Pages: Auth · Events · Seats · Bookings · Profile      │
│                  Admin Dashboard                        │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP + credentials (session cookie)
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   SPRING BOOT API                       │
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌────────────────┐  │
│  │  /api/users │  │ /api/events │  │ /api/bookings  │  │
│  └─────────────┘  └─────────────┘  └────────────────┘  │
│                                                         │
│         Spring Security (Session-based Auth)            │
│         AuthenticationManager · SecurityContext         │
└────────────────────┬────────────────────────────────────┘
                     │ JPA / Hibernate
                     ▼
┌─────────────────────────────────────────────────────────┐
│                      MySQL DB                           │
│   users · events · bookings · seats                     │
└─────────────────────────────────────────────────────────┘
