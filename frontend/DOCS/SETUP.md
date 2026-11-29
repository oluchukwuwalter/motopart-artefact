# Setup and Installation Guide

Complete guide to set up the Authoparts Frontend for development and production.

### 1. Clone Repository

\`\`\`bash
git clone https://github.com/company_github_username/authopartsfront.git
cd authopartsfront
\`\`\`

### 2. Install Dependencies

\`\`\`bash
# Using pnpm/npm (assuming we are using npm, run)

npm install
\`\`\`

### 3. Configure Environment Variables

\`\`\`bash
cp .env
\`\`\`

Add these variables:
\`\`\`env
# Backend API URL (REQUIRED)
NEXT_PUBLIC_BACKEND_URL=backend_url/api/v1

# Cloudinary Configuration (REQUIRED for image uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_preset_name
\`\`\`

### 4. Start Development Server

\`\`\`bash
npm run dev
\`\`\`

Access at: \`http://localhost:3000\`

## Configuration Guide

### Backend Setup

The frontend requires a backend API running.

**Verify backend is running:**
\`\`\`bash
curl backend_url/api/v1/markets
\`\`\`

**If not running:**
- Check backend repository
- Ensure correct port (default: 5000)
- Verify CORS configuration allows \`http://localhost:3000\`

### Cloudinary Setup

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Go to Dashboard → find **Cloud Name**
3. Go to Settings → Upload → Create unsigned upload preset
4. Add credentials to \`.env.local\`

**Test image upload:**
- Sign up on frontend
- Navigate to vendor area
- Try uploading an image

## Development

### Available Commands

\`\`\`bash
npm dev       # Start dev server with hot reload
npm build     # Build for production
npm start     # Start production server
npm lint      # Run ESLint
\`\`\`

### Development Features

- ✅ Hot Module Replacement (HMR)
- ✅ Fast Refresh (preserves component state)
- ✅ Full TypeScript support
- ✅ ESLint integration


## Testing

### Manual Testing

1. **Sign Up**
   - Go to \`/signup\`
   - Choose role (Customer/Vendor/Admin)
   - Complete registration
   - Verify email

## Production Deployment

### Build for Production
\`\`\`bash
npm run build
\`\`\`

Creates optimized build in \`.next/\` directory.

### Environment Variables for Production

\`\`\`.env.production.local
# Use production API URL (HTTPS)
NEXT_PUBLIC_BACKEND_URL=https://api.yourdomain.com/api/v1

# Production Cloudinary account
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=production_account
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=production_preset
\`\`\`

### Deployment Options

#### Vercel (Recommended)

## Troubleshooting

### Cannot Connect to Backend

**Problem**: API returns 404 or connection refused

**Solutions**:
- Verify backend running: \`curl backend_url/api/v1/markets\`
- Check \`NEXT_PUBLIC_BACKEND_URL\` in \`.env.local\`
- Ensure backend CORS includes \`frontend_url\`

### Image Upload Fails

**Problem**: Images don't upload
**Solutions**:
- Verify Cloudinary credentials
- Check upload preset is "Unsigned"
- Test with smaller files
- Check Cloudinary quota

### Module Not Found

**Problem**: "Cannot find module" errors
**Solutions**:
\`\`\`bash
rm -rf node_modules pnpm-lock.yaml
npm install
\`\`\`

### Styling Issues

**Problem**: Tailwind classes not applying

**Solutions**:
- Restart dev server
- Clear \`.next\` cache
- Clear browser cache

### Authentication Issues
**Problem**: Login/logout not working

**Solutions**:
- Clear browser cookies
- Check backend JWT config
- Check backend issuing tokens


### Production Mode Locally
\`\`\`bash
npm build && npm start
\`\`\`

## Additional Resources

- [README](../README.md) - Project overview
- [API Documentation](./API.md) - API endpoints
- [Contributing Guide](../CONTRIBUTING.md) - Development guidelines
- [Next.js Docs](https://nextjs.org)
- [React Docs](https://react.dev)
- [Tailwind Docs](https://tailwindcss.com)

