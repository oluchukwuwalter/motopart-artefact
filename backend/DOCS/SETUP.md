# AutoParts Backend Setup Guide

Complete guide for local development and production deployment.

## Prerequisites
- **Node.js**: 18.0 or higher
- npm/pnpm/yarn: Package manager (use npm)
- **PostgreSQL**: 12 or higher
- **Git**: For version control


## Local Development Setup
### 1. Clone Repository

\`\`\`bash
git clone https://github.com/company_github_username/autobackend.git
cd autobackend
\`\`\`

### 2. Install Dependencies

\`\`\`bash
# Using pnpm (assuming you not using npm)
npm install

\`\`\`

### 3. Setup PostgreSQL Database

\`\`\`
** set of a PostgreSQL DB**

### 4. Configure Environment Variables

\`\`\`
# Database Connection
DATABASE_URL=postgresql_url_

# Server Configuration
NODE_ENV=development
PORT=5000
Setup the admin emails in the .env

# Frontend URL (for CORS)
FRONTEND_URL=add_your_frontend_url_here

# JWT Secret (use openssl rand -base64 32)
JWT_SECRET=dev-secret-key-change-in-production-use-openssl

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@authoparts.com

# Google OAuth
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_CALLBACK_URL=http://backend_url/api/v1/auth/google/callback
\`\`\`

Use the output as JWT_SECRET in .env

### 6. Setup Gmail for Email Sending
1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Create App Password at myaccount.google.com/apppasswords
4. Use the generated password as SMTP_PASS

### 7. Setup Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project
3. Go to Credentials → Create OAuth 2.0 Client ID
4. Set redirect URI: \`frontend_url/api/v1/auth/google/callback\`
5. Copy Client ID and Secret to .env

### 8. Run Database Migrations
\`\`\`bash
# Run migrations
npm prisma migrate dev --name init

# Seed database (add the admin email in the .env)
npm prisma db seed

# Open Prisma Studio to verify
npm prisma studio
\`\`\`

### 9. Start Development Server
\`\`\`bash
npm dev
\`\`\`

Server runs at: \`http://localhost:5000\`
Swagger docs at: \`http://localhost:5000/api\`

## Available Commands

\`\`\`bash
# Development
npm dev              # Start with hot reload
npm start:dev        # Start development mode
npm debug            # Debug mode with DevTools

# Production
npm build            # Build for production
npm start:prod       # Start production server

# Database
npm prisma migrate dev    # Run migrations
npm prisma migrate status # Check migration status
npm prisma generate       # Generate Prisma client
npm prisma studio         # Open Prisma Studio GUI
npm prisma db seed        # Seed database
npm prisma db push        # Sync schema with DB


### Creating Migrations

After updating \`prisma/schema.prisma\`:

\`\`\`bash
npm prisma migrate dev --name describe_change
\`\`\`

This creates:
- SQL migration file in \`prisma/migrations/\`
- Applies changes to database
- Regenerates Prisma client

### Viewing Schema

\`\`\`bash
# Open database browser
npm prisma studio

# View schema file
cat prisma/schema.prisma
\`\`\`

## Testing API

### Using Swagger UI

1. Open \`http://localhost:5000/api\`
2. Endpoints listed with descriptions
3. Click "Try it out" to test endpoints
4. "Authorize" button for JWT authentication


### Deployment Options

#### Render/Railway

#### Railway
1. Push to GitHub
2. Go to [railway.app](https://railway.app)
3. Create new project
4. Connect GitHub repository
5. Add PostgreSQL plugin
6. Configure environment variables
7. Deploy

#### Render
1. Push to GitHub
2. Go to [render.com](https://render.com)
3. Create New → Web Service
4. Connect GitHub
5. Configure:
   - Runtime: Node
   - Build: \`npm install && pnpm build\`
   - Start: \`npm start:prod\`
6. Add environment variables
7. Deploy

WORKDIR /app

# Install dependencies
COPY package*.json npm-lock.yaml ./
RUN npm install -g npm && npm install --frozen-lockfile


### Email Not Sending
**Problem**: "SMTP error" or emails not received
**Solutions**:
- Verify Gmail SMTP credentials
- Enable "Less secure app access" or use App Password
- Check SMTP_HOST and SMTP_PORT are correct
- Verify sender email in SMTP_USER

### JWT Authentication Fails
**Problem**: "401 Unauthorized"
**Solutions**:
- Verify JWT_SECRET is set
- Check token in cookies: \`document.cookie\`
- Ensure token hasn't expired (7 days)
- Verify \`Authorization\` header format: \`Bearer <token>\`

### Connection Pooling
PostgreSQL connection pooling is handled by Prisma. For production with many concurrent connections, use PgBouncer:
