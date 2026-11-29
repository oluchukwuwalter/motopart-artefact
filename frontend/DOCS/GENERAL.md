# Authoparts Frontend

A modern, full-featured e-commerce marketplace platform for auto parts built with Next.js 16, TypeScript, and Tailwind CSS. This frontend application enables customers to browse and purchase auto parts, vendors to manage their inventory, and administrators to oversee the entire marketplace.

## 🎯 Features

### Customer Features
- **Product Browsing**: Search and filter auto parts by categories and subcategories
- **Market Discovery**: Browse available markets and vendors
- **Product Details**: View detailed product information including images, descriptions, and availability
- **Cart Management**: Add products to cart and manage orders
- **User Authentication**: Sign up, sign in, and password reset functionality
- **Email Verification**: Secure account verification via email

### Vendor Features
- **Inventory Management**: Add, edit, and manage product inventory with images
- **Shop Profile**: Set up and customize vendor shop information
- **Analytics**: Track shop performance and sales metrics
- **Onboarding**: Complete vendor verification and setup process
- **Profile Management**: Update vendor information and settings

### Admin Features
- **Analytics Dashboard**: Monitor marketplace metrics and performance
- **Market Management**: Create and manage markets and lanes
- **Vendor Management**: Review and verify vendor applications
- **Featured Products**: Curate and manage featured product listings
- **Feedback Management**: View and manage customer feedback
- **Settings**: Configure marketplace settings and policies

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** 18.17.0 or higher
- **npm** or **yarn** or **pnpm** (pnpm recommended)
- A backend API server running (see [Backend Setup](#backend-setup))

## 🚀 Quick Start

### 1. Clone the Repository
\`\`\`bash
git clone https://github.com/company_github_username/authopartsfront.git
cd authopartsfront
\`\`\`

### 2. Install Dependencies
\`\`\`bash
pnpm install
\`\`\`

### 3. Configure Environment Variables
Create a \`.env.local\` file in the root directory with the following variables:

\`\`\`env
# Backend API Configuration
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000/api/v1

# Cloudinary Configuration (for image uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
\`\`\`

**Getting Cloudinary Credentials:**
1. Sign up for a free account at [Cloudinary](https://cloudinary.com/)
2. Navigate to your Dashboard to find your Cloud Name
3. Create an unsigned upload preset in Settings → Upload

### 4. Start the Development Server
\`\`\`bash
pnpm dev
\`\`\`

The application will be available at \`http://localhost:3000\`

### 5. Access Different User Roles
- **Customer**: Navigate to the homepage or \`/market\` to browse products
- **Vendor**: Sign up as a vendor and access \`/vendor/Inventory\` to manage your shop
- **Admin**: Admin access is configured on the backend; navigate to \`/admin\` when authenticated as an admin user

## 📁 Project Structure

\`\`\`
authopartsfront/
├── app/                          # Next.js App Router
│   ├── (admin)/                  # Admin dashboard routes
│   │   └── admin/                # Admin pages (analytics, vendors, etc.)
│   ├── (auth)/                   # Authentication routes
│   │   ├── signin/               # Sign in page
│   │   ├── signup/               # Sign up page
│   │   ├── reset-password/       # Password reset
│   │   └── verify-email/         # Email verification
│   ├── (customer)/               # Customer-facing routes
│   │   ├── market/               # Market browsing
│   │   ├── products/             # Product listing and details
│   │   ├── about/                # About page
│   │   ├── faq/                  # FAQ page
│   │   └── terms/                # Terms of service
│   └── (vendor)/                 # Vendor dashboard routes
│       └── vendor/               # Vendor pages (inventory, profile, etc.)
├── components/                   # React components
│   └── ui/                       # shadcn/ui components
├── context/                      # React Context (authentication)
├── hooks/                        # Custom React hooks
│   ├── fetch/                    # Data fetching hooks (React Query)
│   └── suspense/                 # React suspense hooks
├── lib/                          # Utility functions and helpers
│   ├── auth/                     # Authentication utilities
│   ├── validation/               # Form validation schemas (Zod)
│   └── types.ts                  # TypeScript type definitions
├── providers/                    # React providers
├── public/                       # Static assets
└── proxy.ts                      # Next.js middleware configuration
\`\`\`

## 🔌 API Integration

This frontend communicates with a backend API. The API client is configured in \`lib/auth/api-client.ts\` and uses Axios for HTTP requests.

### Base URL Configuration
The API base URL is set via the \`NEXT_PUBLIC_BACKEND_URL\` environment variable. Default: \`https://api.yourdomain.com/api/v1\`

### Authentication
- Uses JWT tokens for authentication
- Tokens are stored in cookies (with \`withCredentials: true\`)
- 401 responses trigger re-authentication flow
- See [API Documentation](./DOCS/API.md) for detailed endpoint information

### Error Handling
- API errors are logged to the console
- 401 (Unauthorized) errors are handled by the authentication context
- User-friendly error messages are displayed via toast notifications

## 🛠 Tech Stack

### Frontend Framework
- **Next.js 16.2.6** - React framework with App Router
- **React 19** - UI library
- **TypeScript 5.7.3** - Type safety

### Styling
- **Tailwind CSS 4.2.0** - Utility-first CSS
- **Tailwind PostCSS** - CSS-in-JS processing
- **Radix UI** - Accessible component primitives

### Form & Validation
- **React Hook Form 7.54.1** - Efficient form handling
- **Zod 3.24.1** - TypeScript-first schema validation
- **@hookform/resolvers** - Integration between React Hook Form and Zod

### Data & State Management
- **React Query 5.101.0** - Server state management and caching
- **Axios 1.17.0** - HTTP client
- **Context API** - Application-wide state (authentication)

### UI Components & Utilities
- **shadcn/ui** - Built on Radix UI and Tailwind CSS
- **Lucide React 0.564.0** - Icon library
- **Next Themes 0.4.6** - Dark mode support
- **Sonner 1.7.1** - Toast notifications
- **Recharts 2.15.0** - Data visualization

### Additional Libraries
- **date-fns 4.1.0** - Date manipulation
- **js-cookie 3.0.8** - Cookie management
- **cmdk 1.1.1** - Command/search interface
- **Embla Carousel** - Carousel component

## 📦 Dependencies

For a complete list of dependencies and their versions, see \`package.json\`.

## 🔐 Environment Variables

Create a \`.env.local\` file with the following variables:

\`\`\`env
# Required: Backend API URL
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000/api/v1

# Required: Cloudinary Image Upload
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_preset_name
\`\`\`

**Note**: Variables prefixed with \`NEXT_PUBLIC_\` are exposed to the browser. Never store sensitive secrets in these variables.

## 🧪 Available Scripts

\`\`\`bash
# Development
pnpm dev              # Start development server with hot reload

# Production
pnpm build            # Build for production
pnpm start            # Start production server

# Linting
pnpm lint             # Run ESLint
\`\`\`

## 🎨 Styling & Theming

### Tailwind CSS Configuration
- Tailwind v4 with PostCSS
- Custom theme configuration
- Semantic color tokens for consistent design

### Component Library
- Uses **shadcn/ui** for accessible, composable components
- All UI components can be customized via \`components/ui/\`
- Dark mode support via \`next-themes\`

## 🔄 Data Fetching

This project uses **React Query** for efficient data fetching and caching:

### Custom Hooks
Located in \`hooks/fetch/\`, these hooks manage API communication:
- \`use-admin-analytics.ts\` - Fetch analytics data
- \`use-admin-featured.ts\` - Manage featured products
- \`use-admin-feedback.ts\` - Get customer feedback
- \`use-public.ts\` - Public data fetching
- \`use-taxonomy.ts\` - Category and taxonomy data
- \`use-vendor-onboarding.ts\` - Vendor setup data
- \`use-vendor-profile.ts\` - Vendor profile information
- \`use-vendors-verification.ts\` - Vendor verification status

## 🔑 Key Types

The application uses TypeScript interfaces defined in \`lib/types.ts\`:

\`\`\`typescript
// Market & Location
Shop, Market, Lane

// Products
GlobalItem, VendorInventory, Category, SubCategory

// User & Auth
User, Vendor, Admin

// Other
ContactMethod (WHATSAPP | PHONE | EMAIL)
\`\`\`

## 📝 Form Validation

Form validation schemas are defined in \`lib/validation/\`:
- \`signup-schema.ts\` - User registration validation
- \`admin-schema.ts\` - Admin form validation

Schemas use **Zod** for runtime type checking and are integrated with **React Hook Form**.

## 📚 Documentation

- [API Documentation](./DOCS/API.md) - Complete API endpoint reference
- [Setup Guide](./DOCS/SETUP.md) - Detailed installation and deployment instructions
- [Contributing Guide](./CONTRIBUTING.md) - Development guidelines and workflow

## 🐛 Troubleshooting

### Backend Connection Issues
**Problem**: "Cannot connect to backend"
- Ensure \`NEXT_PUBLIC_BACKEND_URL\` is correctly configured
- Verify your backend API server is running
- Check CORS configuration on the backend

### Image Upload Issues
**Problem**: Images aren't uploading
- Verify Cloudinary credentials in \`.env.local\`
- Check that your upload preset is configured as unsigned
- Ensure your Cloudinary account has sufficient quota

### Authentication Issues
**Problem**: Stuck on login or cannot access protected pages
- Clear browser cookies and cache
- Check that the backend is issuing valid JWT tokens
- Verify \`withCredentials: true\` in API configuration

## 📄 License

This project is private. For licensing information, contact the project maintainers.

## 👥 Support

For issues and questions:
1. Check existing [Issues](https://github.com/MarkC1-code/authopartsfront/issues)
2. Create a new issue with detailed information
3. Review the [Setup Guide](./DOCS/SETUP.md) and [API Documentation](./DOCS/API.md)

---

**Last Updated**: July 2026  
**Version**: 0.1.0
