# Next.js Secure Authentication Application

A secure web application built with Next.js 15 (App Router), featuring user authentication, Oracle database profile management, and action logging.

## Features

- **File-system Based Routing**: Uses Next.js 15 App Router for intuitive, file-based routing
- **Secure Authentication**: NextAuth.js v5 with credentials-based authentication
- **User Management**: Manual user creation via CLI scripts
- **Database**: SQLite database with better-sqlite3 (no external dependencies)
- **Oracle Profile Management**: Store and manage Oracle database credentials (encrypted)
- **Action Logging**: Automatic logging of user actions and activity
- **Cross-Platform**: Works on Windows, macOS, and Linux

## Database Schema

The application uses three main tables:

1. **users**: Stores user credentials with bcrypt-hashed passwords
2. **oracle_profiles**: Stores Oracle database credentials (encrypted) linked to users
3. **action_logs**: Tracks user actions with timestamps, IP addresses, and user agents

## Prerequisites

- Node.js 18+ or 20+
- npm or yarn

## Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Configure environment variables:

Edit the `.env` file and update the following:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-change-this-in-production-min-32-chars

# Encryption key for Oracle passwords (32 characters)
ENCRYPTION_KEY=change-this-to-32-char-secret-key
```

**Important**: Change `NEXTAUTH_SECRET` and `ENCRYPTION_KEY` to secure random strings before deploying to production.

## Usage

### Adding Users

Users must be added manually using one of the provided scripts:

#### Option 1: Interactive Script

```bash
npm run add-user
```

This will prompt you for:
- Username
- Password
- Optional Oracle database credentials

#### Option 2: Command-Line Script

```bash
npm run add-user-cli -- <username> <password>
```

With Oracle credentials:

```bash
npm run add-user-cli -- admin SecurePass123 oracle_user oracle_pass localhost 1521 ORCL
```

**Example**:
```bash
npm run add-user-cli -- admin MySecurePassword123
```

### Running the Application

#### Development Mode

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

#### Production Mode

```bash
npm run build
npm start
```

## Application Structure

```
nextjs/
├── app/
│   ├── actions/
│   │   └── auth.ts              # Server actions for authentication
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts     # NextAuth API route
│   ├── dashboard/
│   │   └── page.tsx             # Protected dashboard page
│   ├── login/
│   │   └── page.tsx             # Login page
│   └── page.tsx                 # Home page
├── lib/
│   ├── auth.ts                  # NextAuth configuration
│   ├── db.ts                    # Database initialization
│   ├── encryption.ts            # Password encryption utilities
│   └── users.ts                 # User management functions
├── scripts/
│   ├── add-user.ts              # Interactive user creation script
│   └── add-user-cli.ts          # CLI user creation script
├── types/
│   └── next-auth.d.ts           # NextAuth type definitions
├── middleware.ts                # Route protection middleware
├── .env                         # Environment variables
└── database.db                  # SQLite database (created on first run)
```

## Security Features

1. **Password Hashing**: User passwords are hashed using bcryptjs with salt rounds
2. **Encryption**: Oracle passwords are encrypted using AES encryption
3. **Session Management**: Secure JWT-based sessions with NextAuth
4. **Route Protection**: Middleware protects all routes except login and public pages
5. **Action Logging**: All user actions are logged with timestamps and metadata

## Available Routes

- `/` - Home page (redirects to dashboard if authenticated)
- `/login` - Login page
- `/dashboard` - Protected dashboard showing user info, Oracle profile, and activity logs
- `/api/auth/*` - NextAuth API routes

## Development

### Project Structure

The application follows Next.js 15 App Router conventions:
- Server Components by default for better performance
- Client Components marked with `'use client'` directive
- Server Actions for form handling and mutations
- File-system based routing in the `app/` directory

### Database Functions

Located in `lib/users.ts`:
- `createUser(username, password)` - Create a new user
- `getUserByUsername(username)` - Retrieve user by username
- `getUserById(id)` - Retrieve user by ID
- `verifyPassword(password, hash)` - Verify password against hash
- `createOracleProfile(...)` - Create Oracle profile for user
- `getOracleProfileByUserId(userId)` - Get Oracle profile
- `logAction(...)` - Log user action
- `getUserActionLogs(userId, limit)` - Get user's action logs

## Windows Compatibility

This application is fully compatible with Windows. The dependencies (better-sqlite3, bcryptjs, etc.) all support Windows natively.

## Troubleshooting

### Database Issues

If you encounter database issues, delete the `database.db` file and restart the application. The database will be recreated automatically.

### Authentication Issues

1. Ensure `NEXTAUTH_SECRET` is set in `.env`
2. Make sure you've created at least one user
3. Check that the database file exists and has the correct permissions

### Port Already in Use

If port 3000 is already in use, you can specify a different port:

```bash
npm run dev -- -p 3001
```

## License

MIT
