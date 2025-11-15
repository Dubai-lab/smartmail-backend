SmartMail Backend Developer Handbook
1. Project Overview
SmartMail Backend is the core service layer for the SmartMail SaaS platform. It is built using NestJS (TypeScript) with Prisma ORM and PostgreSQL for database management. The backend provides APIs for user authentication, email template management, SMTP configuration, API key generation, OTP delivery, plans, payments, and admin system control.
2. Folder Structure
The backend follows a modular structure for scalability and clarity. Each feature (e.g., auth, users, templates, smtp) is encapsulated in its own folder under src/.

src/
 ├── app.module.ts             → Root application module
 ├── main.ts                   → Application bootstrap file
 ├── prisma/                   → Prisma ORM setup
 │    ├── prisma.service.ts     → Handles DB connection
 │    ├── prisma.module.ts      → Makes Prisma injectable
 │    └── schema.prisma         → Database schema definition
 ├── auth/                     → Authentication & JWT logic
--------plans                     enforce plan on user who register e.g. free plan all new users
 ├── users/                    → User registration, profiles, plans
 ├── templates/                → Email templates (builder, CRUD)
 ├── smtp/                     → SMTP configurations and validation
 ├── apikeys/                  → API key generation & validation
 ├── mail/                     → Email/OTP sending logic
 ├── payments/                 → Payment processing & plan upgrade
 ├── logs/                     → System and activity logs
 ├── settings/                 → Admin settings management
 ├── contacts/                 → User contact and support handling
 └── common/                   → Guards, decorators, filters, helpers

3. DTO Files
DTOs (Data Transfer Objects) define the structure and validation of data received via API requests. They are used in controllers to enforce validation rules and ensure data integrity.
Examples include:
•	auth/dto/login.dto.ts – Validates user credentials for login
•	auth/dto/register.dto.ts – Defines fields for registration (name, email, password)
•	mail/dto/otp-request.dto.ts – Used for sending OTP requests
•	templates/dto/create-template.dto.ts – Template creation fields
•	apikeys/dto/generate-key.dto.ts – Defines input for API key creation
4. Models (Prisma Entities)
Prisma manages the database models which represent application entities like users, templates, SMTP configs, API keys, payments, and logs. Each model defines relationships and constraints.
5. Common Utilities
The common module provides global utilities used across all modules, including guards, interceptors, decorators, and exception filters.
•	guards/jwt-auth.guard.ts – Protects private routes using JWT verification
•	guards/roles.guard.ts – Handles role-based access control
•	decorators/user.decorator.ts – Extracts logged-in user data
•	interceptors/logging.interceptor.ts – Logs all HTTP requests and responses
•	exceptions/http-exception.filter.ts – Centralized error handler
6. Authentication & JWT System
The Auth module handles registration, login, and token management. Passwords are encrypted using bcrypt, and JWT tokens are generated to authorize requests. Role-based guards restrict access for ADMIN vs USER.
7. Mail and OTP Logic
The Mail module integrates with SMTP configurations and handles the sending of transactional emails and OTPs. Users can configure SMTP credentials and test connections. OTP requests validate API keys, render templates, and send emails using nodemailer transport.
8. Settings, Logs, and Contacts
Settings store global platform configurations. Logs capture user actions and system events. Contacts manage support messages from users, allowing admins to reply and track conversation statuses.
9. Database and Seeding
Prisma schema defines all models and relationships. Migration commands create and update the database schema. A seed script populates default records including admin user, plans, and settings.
10. Environment Configuration
The .env file contains sensitive configuration keys required for the backend to function. Typical variables include database connection string and SMTP credentials.

DATABASE_URL="postgresql://user:password@localhost:5432/smartmail"
JWT_SECRET="supersecretkey"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587

11. Project Lifecycle
A typical user journey: Register → Verify Email → Create Template → Configure SMTP → Generate API Key → Send OTP/Email → Track Logs → Upgrade Plan → Admin Review.
12. Future Enhancements
•	Integrate BullMQ for queued email sending
•	Add webhook delivery tracking and analytics
•	Implement email templates marketplace
•	Enhance dashboard with live statistics
