# ESahayak - Buyer Lead Management System

A comprehensive buyer lead management system built with Next.js, TypeScript, and PostgreSQL. This application allows you to capture, manage, and track buyer leads with advanced filtering, search capabilities, and CSV import/export functionality.

## Features

### Core Functionality
- **Lead Management**: Create, view, edit, and delete buyer leads
- **Advanced Filtering**: Filter leads by city, property type, status, and timeline
- **Search**: Full-text search across name, email, and phone
- **Pagination**: Efficient pagination for large datasets
- **CSV Import/Export**: Bulk import leads and export filtered data
- **Authentication**: Magic link authentication with NextAuth.js
- **Ownership**: Users can only edit their own leads
- **History Tracking**: Track all changes to leads with audit trail

### Data Model
- **Buyers**: Complete lead information including contact details, property preferences, budget, and timeline
- **Buyer History**: Audit trail of all changes made to leads
- **User Management**: Secure user authentication and session management

### Validation & Safety
- **Zod Validation**: Client and server-side validation
- **Rate Limiting**: Prevents abuse with request rate limiting
- **Concurrency Control**: Prevents data conflicts during editing
- **Error Boundaries**: Graceful error handling throughout the app

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: NextAuth.js with magic link
- **Validation**: Zod
- **UI Components**: Radix UI, Lucide React
- **Testing**: Jest

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd esahayak-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   # Database (SQLite for development)
   DATABASE_URL="file:./dev.db"
   
   # NextAuth.js
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"
   
   # Email (for magic link auth - optional for development)
   EMAIL_SERVER_HOST="smtp.gmail.com"
   EMAIL_SERVER_PORT=587
   EMAIL_SERVER_USER="your-email@gmail.com"
   EMAIL_SERVER_PASSWORD="your-app-password"
   EMAIL_FROM="your-email@gmail.com"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Push schema to database (SQLite)
   npx prisma db push
   
   # (Optional) Seed the database with sample data
   npx prisma db seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

7. **Sign in for testing**
   - Use email: `demo@esahayak.com`
   - Check the console/terminal for the magic link
   - Copy and paste the magic link in your browser to sign in

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   └── buyers/        # Buyer management endpoints
│   ├── auth/              # Authentication pages
│   ├── buyers/            # Buyer management pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   └── ...               # Feature-specific components
├── lib/                  # Utility functions and configurations
│   ├── auth.ts           # NextAuth configuration
│   ├── db.ts             # Database connection
│   ├── validations.ts    # Zod schemas
│   ├── csv.ts            # CSV import/export utilities
│   └── rate-limit.ts     # Rate limiting utilities
├── __tests__/            # Test files
└── types/                # TypeScript type definitions
```

## API Endpoints

### Authentication
- `POST /api/auth/signin` - Sign in with email
- `GET /api/auth/signin` - Sign in page
- `GET /api/auth/verify-request` - Email verification page

### Buyers
- `GET /api/buyers` - List buyers with filtering and pagination
- `POST /api/buyers` - Create a new buyer
- `GET /api/buyers/[id]` - Get buyer details
- `PUT /api/buyers/[id]` - Update buyer
- `DELETE /api/buyers/[id]` - Delete buyer
- `POST /api/buyers/import` - Import buyers from CSV
- `GET /api/buyers/export` - Export buyers to CSV

## Data Validation

The application uses Zod for comprehensive validation:

- **Client-side**: Real-time form validation with helpful error messages
- **Server-side**: API endpoint validation to ensure data integrity
- **CSV Import**: Row-by-row validation with detailed error reporting

### Validation Rules

- **Full Name**: 2-80 characters, required
- **Phone**: 10-15 digits, required
- **Email**: Valid email format, optional
- **BHK**: Required for Apartment and Villa property types
- **Budget**: Maximum must be >= minimum when both provided
- **Notes**: Maximum 1000 characters

## CSV Import/Export

### Import Format
The CSV file should have the following headers:
```
fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
```

### Supported Values
- **City**: CHANDIGARH, MOHALI, ZIRAKPUR, PANCHKULA, OTHER
- **Property Type**: APARTMENT, VILLA, PLOT, OFFICE, RETAIL
- **BHK**: ONE, TWO, THREE, FOUR, STUDIO
- **Purpose**: BUY, RENT
- **Timeline**: ZERO_TO_THREE_MONTHS, THREE_TO_SIX_MONTHS, MORE_THAN_SIX_MONTHS, EXPLORING
- **Source**: WEBSITE, REFERRAL, WALK_IN, CALL, OTHER
- **Status**: NEW, QUALIFIED, CONTACTED, VISITED, NEGOTIATION, CONVERTED, DROPPED

## Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set up environment variables in Vercel dashboard
4. Deploy

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Railway
- Heroku
- AWS
- DigitalOcean

## Design Decisions

### Validation Strategy
- **Client-side validation**: Provides immediate feedback to users
- **Server-side validation**: Ensures data integrity and security
- **Zod schemas**: Shared validation logic between client and server

### State Management
- **React hooks**: Local state management for forms and UI
- **URL state**: Filters and pagination synced with URL for bookmarking
- **Server state**: Fetched data managed with React's built-in state

### Authentication
- **Magic links**: Passwordless authentication for better UX
- **NextAuth.js**: Industry-standard authentication library
- **Session management**: Secure session handling with database storage

### Database Design
- **Prisma ORM**: Type-safe database access
- **PostgreSQL**: Robust relational database
- **Migrations**: Version-controlled database schema changes
- **Audit trail**: Complete history tracking for all changes

## What's Implemented vs Skipped

### ✅ Implemented
- Complete CRUD operations for buyer leads
- Advanced filtering and search functionality
- CSV import/export with validation
- Magic link authentication
- Ownership-based permissions
- Rate limiting and error handling
- Responsive design with Tailwind CSS
- Unit tests for CSV validation
- Audit trail for all changes

### ⏭️ Skipped (Nice-to-haves)
- Real-time notifications
- Advanced analytics dashboard
- File upload for attachments
- Email notifications
- Advanced search with filters
- Bulk operations on selected leads

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the GitHub repository.