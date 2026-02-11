# Kraken Data - Email Analytics Dashboard

A powerful, feature-rich email analytics dashboard that integrates with MailChimp, ActiveCampaign, Keap, Lawmatics, and more via Zapier. Features AI-powered email generation using OpenAI to create new campaigns based on your winning patterns.

![Kraken Data](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## Features

### 🎯 Core Features
- **Multi-Provider Support**: Integrates with MailChimp, ActiveCampaign, Keap (Infusionsoft), Lawmatics, and Zapier
- **Real-time Sync**: Automatically pull campaign data from email service providers
- **AI-Powered Email Generation**: Use OpenAI to generate email ideas, subject lines, and content based on your winning campaigns
- **Advanced Analytics**: Deep analysis of email performance patterns with NLP
- **Visual Dashboards**: Beautiful charts and graphs powered by Chart.js
- **CSV Export**: Export campaign data for further analysis
- **Role-Based Access**: Admin and Analyst user roles with different permissions

### 📊 Analytics Capabilities
- **Performance Metrics**: Track open rates, click rates, bounce rates, and unsubscribe rates
- **Subject Line Analysis**: Analyze patterns in successful subject lines
  - Common word frequency
  - Emoji usage impact
  - Question marks and exclamation points effectiveness
  - Number usage patterns
  - Urgency word analysis
  - Personalization effectiveness
- **Send Time Optimization**: Identify best days and times to send emails
- **Content Analysis**: TF-IDF based content pattern recognition
- **Top Performer Identification**: Automatically identify and highlight best-performing campaigns
- **AI-Powered Recommendations**: Get actionable insights to improve campaign performance

### 🤖 AI-Powered Features (OpenAI Integration)
- **Generate Email Ideas**: Create complete campaign concepts based on your top performers
- **Smart Subject Lines**: AI generates subject lines following your winning patterns
- **Content Generation**: Full email body creation tailored to your audience
- **Campaign Improvement**: Get AI recommendations to optimize underperforming campaigns
- **Pattern Recognition**: Analyze winning campaigns and generate new ones following successful patterns
- **A/B Test Suggestions**: Receive data-driven testing recommendations

### 🎨 Design
- Modern, minimalist design with black, white, yellow, and red color scheme
- Fully responsive interface
- Intuitive navigation and user experience
- Custom Kraken Data branding

## Tech Stack

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **PostgreSQL** database
- **Sequelize** ORM
- **JWT** authentication
- **OpenAI GPT-4** for AI-powered email generation
- **Natural** library for NLP analysis
- **bcryptjs** for password hashing
- **Axios** for API integrations

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **React Router** for navigation
- **Chart.js** & **Recharts** for data visualization
- **Tailwind CSS** for styling
- **Axios** for API calls

## Installation

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 12+
- Email Service Provider API keys (at least one):
  - MailChimp API key + Server Prefix
  - ActiveCampaign API URL + API Key
  - Keap (Infusionsoft) API Key
  - Lawmatics API Key
- OpenAI API Key (for AI features - highly recommended)
- Zapier account (optional, for additional integrations)

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd email-analytics-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up the database**
   - Create a PostgreSQL database named `kraken_data`
   - Update the database connection string in `.env`

4. **Configure environment variables**

   Backend (.env in `/backend`):
   ```env
   NODE_ENV=development
   PORT=5000
   DATABASE_URL=postgresql://username:password@localhost:5432/kraken_data
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d

   # Email Service Providers (configure at least one)
   MAILCHIMP_API_KEY=your-mailchimp-api-key
   MAILCHIMP_SERVER_PREFIX=us1

   ACTIVECAMPAIGN_API_URL=https://youraccount.api-us1.com
   ACTIVECAMPAIGN_API_KEY=your-activecampaign-api-key

   KEAP_API_KEY=your-keap-api-key
   KEAP_API_URL=https://api.infusionsoft.com/crm/rest/v1

   LAWMATICS_API_KEY=your-lawmatics-api-key
   LAWMATICS_API_URL=https://api.lawmatics.com/v1

   # AI Features (highly recommended)
   OPENAI_API_KEY=sk-proj-your-openai-key

   # Optional integrations
   ZAPIER_WEBHOOK_URL=your-zapier-webhook-url

   CORS_ORIGIN=http://localhost:3000
   ```

   Frontend (.env in `/frontend`):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend API on http://localhost:5000
   - Frontend on http://localhost:3000

6. **Create the first admin user**

   Use an API client like Postman or curl:
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "admin@example.com",
       "password": "SecurePassword123!",
       "firstName": "Admin",
       "lastName": "User",
       "role": "admin"
     }'
   ```

7. **Set up your email service integrations**

   Once logged in, configure your integrations:
   - Go to the **Integrations** page in Kraken Data
   - Add your email service provider credentials (see detailed guides below)
   - Test each connection
   - Run initial sync to pull campaign data

## Email Service Provider Setup

For detailed, step-by-step instructions on setting up each integration, see **[INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md)**

### Quick Links by Provider

#### MailChimp Setup
1. Get your API key from https://admin.mailchimp.com/account/api/
2. Note your server prefix (e.g., us1, us2)
3. Add to Kraken Data Integrations page
4. Full guide: [MailChimp Integration](INTEGRATION_GUIDE.md#mailchimp-integration)

#### ActiveCampaign Setup
1. Get API URL and Key from Settings → Developer
2. Format: `https://youraccountname.api-us1.com`
3. Add to Kraken Data Integrations page
4. Full guide: [ActiveCampaign Integration](INTEGRATION_GUIDE.md#activecampaign-integration)

#### Keap (Infusionsoft) Setup
1. Generate API key from Admin → Settings → API
2. Use base URL: `https://api.infusionsoft.com/crm/rest/v1`
3. Add to Kraken Data Integrations page
4. Full guide: [Keap Integration](INTEGRATION_GUIDE.md#keap-integration)

#### Lawmatics Setup
1. Generate API key from Settings → Integrations → API
2. Use base URL: `https://api.lawmatics.com/v1`
3. Add to Kraken Data Integrations page
4. Full guide: [Lawmatics Integration](INTEGRATION_GUIDE.md#lawmatics-integration)

#### Zapier Setup (for other platforms)
1. Create Zaps to pull data from any email platform
2. Configure webhooks to send data to Kraken Data
3. Examples: Constant Contact, SendGrid, Campaign Monitor, etc.
4. Full guide: [Zapier Integration](INTEGRATION_GUIDE.md#zapier-integration)

#### OpenAI Setup (for AI features)
1. Get API key from https://platform.openai.com/api-keys
2. Add to backend `.env` file: `OPENAI_API_KEY=sk-proj-...`
3. Restart backend server
4. AI features will be automatically enabled
5. Full guide: [OpenAI Integration](INTEGRATION_GUIDE.md#openai-integration)

## Deployment to Render

This application is configured for easy deployment to Render.

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Render**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New Blueprint Instance"
   - Connect your GitHub repository
   - Render will automatically detect `render.yaml` and set up:
     - PostgreSQL database
     - Backend API service
     - Frontend static site

3. **Set environment variables**
   - In Render dashboard, add your API keys:
     - `MAILCHIMP_API_KEY`
     - `MAILCHIMP_SERVER_PREFIX`
     - `ACTIVECAMPAIGN_API_URL`
     - `ACTIVECAMPAIGN_API_KEY`

4. **Deploy**
   - Render will automatically build and deploy your application
   - Access your app at the provided URL

## Usage

### For Administrators

1. **Login**
   - Navigate to the application URL
   - Enter your admin credentials

2. **Set up Integrations**
   - Go to Integrations page
   - Add your MailChimp and/or ActiveCampaign credentials
   - Test the connection
   - Sync campaigns

3. **Manage Users**
   - Go to Users page
   - Create analyst accounts for team members
   - Manage user permissions and access

4. **Sync Campaigns**
   - Click "Sync Campaigns" on the Dashboard
   - Data will be pulled from your email service providers

### For Analysts

1. **View Dashboard**
   - See overview of all campaign metrics
   - View performance trends
   - Check top-performing campaigns

2. **Explore Campaigns**
   - Browse all campaigns
   - Filter by provider, date, or search terms
   - Sort by various metrics

3. **Analyze Performance**
   - Visit Analytics page for deep insights
   - Review AI-powered recommendations
   - Identify best send times
   - Analyze subject line patterns
   - Export data as CSV

4. **Export Data**
   - Click "Export CSV" on Campaigns page
   - Use exported data in Excel or other tools

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Campaign Endpoints
- `GET /api/campaigns` - Get campaigns (with pagination and filters)
- `GET /api/campaigns/:id` - Get single campaign
- `POST /api/campaigns/sync` - Sync campaigns from providers (admin)
- `GET /api/campaigns/stats` - Get campaign statistics
- `GET /api/campaigns/analyze` - Get performance analysis
- `GET /api/campaigns/export` - Export campaigns as CSV
- `DELETE /api/campaigns/:id` - Delete campaign (admin)

### User Endpoints (Admin Only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/:id/deactivate` - Deactivate user
- `POST /api/users/:id/activate` - Activate user

### Integration Endpoints (Admin Only)
- `GET /api/integrations` - Get all integrations
- `GET /api/integrations/:id` - Get integration by ID
- `POST /api/integrations` - Create integration
- `PUT /api/integrations/:id` - Update integration
- `DELETE /api/integrations/:id` - Delete integration
- `POST /api/integrations/:provider/test` - Test connection
- `POST /api/integrations/:provider/sync` - Sync integration

### AI Generation Endpoints (OpenAI)
- `POST /api/ai/generate-ideas` - Generate email campaign ideas based on top performers
- `POST /api/ai/generate-subject-lines` - Generate subject line variations
- `POST /api/ai/generate-content` - Generate full email content
- `POST /api/ai/improve-campaign/:campaignId` - Get AI recommendations for a specific campaign
- `POST /api/ai/generate-from-patterns` - Generate campaigns following winning patterns

## Project Structure

```
email-analytics-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   │   ├── mailchimp.service.ts
│   │   │   ├── activecampaign.service.ts
│   │   │   ├── keap.service.ts
│   │   │   ├── lawmatics.service.ts
│   │   │   ├── openai.service.ts
│   │   │   └── analysis.service.ts
│   │   └── index.ts         # Entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── contexts/        # React contexts
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── App.tsx          # Main app component
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── render.yaml              # Render deployment config
├── package.json             # Root package.json
└── README.md
```

## Key Features Breakdown

### Email Performance Analysis Engine
The analysis engine uses sophisticated algorithms to:
- Calculate performance scores based on multiple metrics
- Identify patterns in high-performing campaigns
- Use NLP (Natural Language Processing) to analyze email content
- Generate actionable recommendations

### Subject Line Pattern Recognition
- Tokenizes subject lines to find common words
- Measures correlation between subject line characteristics and performance
- Analyzes impact of emojis, questions, urgency words, and numbers
- Provides average length recommendations

### Send Time Optimization
- Analyzes performance by day of week
- Identifies best hours for sending
- Provides statistically significant recommendations

### Security Features
- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control
- Rate limiting to prevent abuse
- CORS configuration
- Helmet.js security headers

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env file
- Verify database exists and user has permissions

### API Integration Issues
- Verify API keys are correct
- Check server prefix for MailChimp (us1, us2, etc.)
- Ensure API URL format is correct for ActiveCampaign
- Test connection using the Test button in Integrations page

### Frontend Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check Node version (18+ required)
- Ensure VITE_API_URL points to correct backend URL

## Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

## Credits

Built with love by the Kraken Data team.

---

**Kraken Data** - Unleash the power of your email data! 🐙