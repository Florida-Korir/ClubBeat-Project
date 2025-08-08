# 🎵 ClubBeat - DJ Song Request System

**ClubBeat** is a modern, real-time DJ song request system designed for clubs and events. It enables seamless interaction between club-goers and DJs through an intuitive web interface, complete with song search, voting, tipping, and feedback features.

![ClubBeat Banner](https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=400)

## ✨ Features

### 🎤 For Club-Goers
- **📱 QR Code Access** - Instant access via QR code scanning
- **🔍 Song Search** - Search YouTube for songs or manually enter requests
- **🗳️ Real-time Voting** - Vote for your favorite requests
- **💰 DJ Tipping** - Tip DJs via M-Pesa (KSH)
- **📝 Feedback System** - Submit suggestions, complaints, or compliments
- **📊 Live Queue** - See current playing song and upcoming requests
- **⚡ Real-time Updates** - Live updates via WebSocket

### 🎧 For DJs
- **🎛️ DJ Dashboard** - Comprehensive queue management
- **▶️ Playback Control** - Mark songs as playing, played, or dismissed
- **💬 Feedback Management** - Provide reasons when dismissing songs
- **📈 Analytics** - View stats on requests, votes, and active users
- **🔄 Real-time Sync** - Instant updates across all connected devices
- **💸 Tip Notifications** - Real-time tip alerts with messages

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20 or higher
- **PostgreSQL** database
- **YouTube Data API Key** (optional, for song search)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/clubbeat.git
   cd clubbeat
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   DATABASE_URL=postgresql://username:password@localhost:5432/clubbeat
   
   # YouTube API (Optional)
   YOUTUBE_API_KEY=your_youtube_api_key_here
   
   # M-Pesa/Daraja API (For production tipping)
   DARAJA_CONSUMER_KEY=your_daraja_consumer_key
   DARAJA_CONSUMER_SECRET=your_daraja_consumer_secret
   DARAJA_PASSKEY=your_daraja_passkey
   DARAJA_SHORTCODE=your_business_shortcode
   
   # Environment
   NODE_ENV=development
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - **Club Interface**: http://localhost:5000
   - **DJ Dashboard**: http://localhost:5000/dj

## 📖 User Guide

### 🎵 For Club-Goers

#### Accessing ClubBeat
1. **QR Code**: Scan the QR code displayed at the venue
2. **Direct URL**: Visit the club's ClubBeat URL
3. **Enter your table number** to get started

#### Requesting Songs

**Method 1: Search Songs**
1. Click the **"Search Songs"** tab
2. Enter a song name or artist (e.g., "Blinding Lights The Weeknd")
3. Click **Search** or press Enter
4. Select your desired song from the results
5. Enter your table number and submit

**Method 2: Manual Entry**
1. Click the **"Manual Entry"** tab
2. Enter the song title and artist manually
3. Enter your table number and submit

#### Voting for Songs
- Click the **❤️ Vote** button next to any pending song request
- You can only vote once per song per IP address
- Vote counts update in real-time

#### Tipping the DJ
1. Click the **"Tip DJ"** button on the main page
2. Enter your table number
3. Enter your M-Pesa phone number (format: 254XXXXXXXXX)
4. Select or enter tip amount in KSH (minimum 50 KSH)
5. Add an optional message
6. Submit and check your phone for M-Pesa prompt

#### Submitting Feedback
1. Click the **"Feedback"** button
2. Choose feedback type:
   - 💡 **Suggestion** - Ideas for improvement
   - ⚠️ **Issue/Complaint** - Problems or concerns
   - ❤️ **Compliment** - Positive feedback
3. Enter a title and detailed description
4. Submit your feedback

### 🎧 For DJs

#### Accessing DJ Dashboard
1. Navigate to `/dj` on your ClubBeat URL
2. View the comprehensive dashboard with:
   - Total requests, votes, and active users
   - Currently playing song (highlighted)
   - Pending song queue

#### Managing Song Requests

**Playing Songs**
1. Find the song in the pending queue
2. Click the **▶️ Play** button
3. Song moves to "Currently Playing" section

**Dismissing Songs with Feedback**
1. Click the **❌ Dismiss** button next to any song
2. Optionally provide feedback explaining why:
   - "Song not available in our system"
   - "Explicit content not allowed"
   - "Technical issues"
   - Custom reason
3. Users will see your feedback in real-time

**Queue Management**
- Songs are automatically sorted by vote count
- Use filters to view specific types of requests
- Clear individual songs or entire queue as needed

#### Viewing Analytics
The dashboard displays real-time statistics:
- **Total Requests**: All-time song requests
- **Total Votes**: Cumulative votes cast
- **Active Users**: Users active in the last hour

#### Managing Tips & Feedback
- **Tips**: Receive real-time notifications when users send tips
- **Feedback**: View user suggestions and complaints
- **Response**: Use feedback to improve the club experience

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ | - |
| `YOUTUBE_API_KEY` | YouTube Data API v3 key | ❌ | - |
| `DARAJA_CONSUMER_KEY` | M-Pesa Daraja consumer key | ❌ | - |
| `DARAJA_CONSUMER_SECRET` | M-Pesa Daraja consumer secret | ❌ | - |
| `DARAJA_PASSKEY` | M-Pesa Daraja passkey | ❌ | - |
| `DARAJA_SHORTCODE` | M-Pesa business shortcode | ❌ | - |
| `NODE_ENV` | Environment mode | ❌ | `development` |
| `PORT` | Server port | ❌ | `5000` |

### YouTube API Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **YouTube Data API v3**
4. Create credentials (API key)
5. Add the API key to your `.env` file

### M-Pesa Daraja API Setup (Optional)

1. Register at [Safaricom Daraja Portal](https://developer.safaricom.co.ke/)
2. Create a new app
3. Get your consumer key, consumer secret, and passkey
4. Add credentials to your `.env` file

## 🛠️ Technology Stack

### Frontend
- **⚛️ React 18** - UI library with TypeScript
- **🎨 Tailwind CSS** - Utility-first styling
- **🧩 shadcn/ui** - Modern component library
- **📡 TanStack Query** - Server state management
- **🔄 React Hook Form** - Form handling with Zod validation
- **📱 Wouter** - Lightweight routing
- **🔌 WebSocket** - Real-time communication

### Backend
- **🟢 Node.js** - Runtime environment
- **⚡ Express.js** - Web framework
- **🐘 PostgreSQL** - Database with Neon serverless
- **🗃️ Drizzle ORM** - Type-safe database operations
- **🔌 WebSocket** - Real-time updates
- **🎵 YouTube Data API** - Song search integration

### Development
- **📦 Vite** - Build tool and dev server
- **📝 TypeScript** - Type safety across the stack
- **🎯 ESLint** - Code linting
- **💅 Prettier** - Code formatting

## 🚀 Deployment

### Using Replit (Recommended)

1. **Fork the Replit**
   - Import the repository to Replit
   - Environment variables are managed automatically

2. **Configure Environment**
   - Add required environment variables in Replit Secrets
   - Database is provisioned automatically

3. **Deploy**
   - Click "Run" to start the application
   - Use Replit's deployment features for production

### Manual Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set up production database**
   - Ensure PostgreSQL is running
   - Run database migrations:
     ```bash
     npm run db:push
     ```

3. **Start production server**
   ```bash
   npm start
   ```

4. **Configure reverse proxy** (nginx example)
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:5000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           
           # WebSocket support
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
       }
   }
   ```

### Environment-Specific Configuration

**Development**
```bash
NODE_ENV=development npm run dev
```

**Production**
```bash
NODE_ENV=production npm start
```

## 🔌 API Reference

### Song Requests

#### GET `/api/song-requests`
Get all song requests with vote counts
```json
{
  "id": "string",
  "requesterName": "string",
  "songTitle": "string", 
  "artist": "string",
  "youtubeUrl": "string",
  "status": "pending|playing|played|dismissed",
  "voteCount": "number",
  "djFeedback": "string",
  "createdAt": "string"
}
```

#### POST `/api/song-requests`
Create a new song request
```json
{
  "requesterName": "Table 5",
  "songTitle": "Blinding Lights",
  "artist": "The Weeknd"
}
```

#### PUT `/api/song-requests/:id/status`
Update song status (DJ only)
```json
{
  "status": "playing|played|dismissed",
  "djFeedback": "Optional feedback message"
}
```

### Voting

#### POST `/api/votes`
Vote for a song request
```json
{
  "songRequestId": "string"
}
```

### Song Search

#### GET `/api/search-songs?q=query`
Search YouTube for songs
```json
[
  {
    "id": "string",
    "title": "string",
    "channelTitle": "string", 
    "thumbnail": "string",
    "duration": "string",
    "url": "string"
  }
]
```

### Tips

#### POST `/api/tips`
Send a tip to the DJ
```json
{
  "tipper": "Table 5",
  "phoneNumber": "254712345678",
  "amount": 100,
  "message": "Great music!"
}
```

### Feedback

#### POST `/api/feedback`
Submit feedback
```json
{
  "submitter": "Table 5",
  "type": "suggestion|complaint|compliment",
  "title": "Better sound system",
  "description": "The bass could be improved"
}
```

## 🔄 WebSocket Events

### Client → Server
- Connection established automatically

### Server → Client
- `song-request-added` - New song added to queue
- `song-request-updated` - Song status changed
- `song-request-deleted` - Song removed from queue
- `votes-updated` - Vote counts updated
- `tip-received` - New tip notification
- `feedback-received` - New feedback submitted

## 🐛 Troubleshooting

### Common Issues

#### "Database connection failed"
- Verify `DATABASE_URL` is correct
- Ensure PostgreSQL is running
- Check network connectivity

#### "YouTube search not working"
- Add `YOUTUBE_API_KEY` to environment
- Verify API key is valid and has YouTube Data API enabled
- Check API quotas and limits

#### "WebSocket connection issues"
- Ensure port 5000 is accessible
- Check firewall settings
- Verify WebSocket support in proxy/load balancer

#### "M-Pesa payments not working"
- Add Daraja API credentials to environment
- Verify business shortcode is correct
- Check M-Pesa API documentation for updates

### Debug Mode

Enable detailed logging:
```bash
DEBUG=clubbeat:* npm run dev
```

### Database Issues

Reset database:
```bash
npm run db:reset
npm run db:push
```

## 🤝 Contributing

### Development Setup

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Test thoroughly**
   ```bash
   npm test
   npm run type-check
   ```
5. **Commit with conventional commits**
   ```bash
   git commit -m "feat: add amazing feature"
   ```
6. **Push and create a Pull Request**

### Code Style

- Use TypeScript for all new code
- Follow existing code patterns
- Add proper error handling
- Include data-testid attributes for UI elements
- Write descriptive commit messages

### Testing

```bash
# Run all tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Safaricom** for the Daraja API (M-Pesa integration)
- **Google** for YouTube Data API
- **Replit** for the development platform
- **shadcn** for the beautiful UI components
- **All contributors** who help make ClubBeat better

## 📞 Support

### Getting Help

1. **Documentation** - Check this README first
2. **Issues** - Create a GitHub issue for bugs
3. **Discussions** - Use GitHub Discussions for questions
4. **Email** - Contact us at support@clubbeat.com

### Feature Requests

We welcome feature requests! Please:
1. Check existing issues first
2. Provide detailed description
3. Explain the use case
4. Consider contributing the feature yourself

---

**Made with ❤️ for the music community**

*ClubBeat - Bringing DJs and music lovers together, one request at a time.*