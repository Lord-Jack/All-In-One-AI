# AI Tools Hub

A comprehensive AI tools directory with user authentication, featuring a curated collection of AI-powered tools across various categories.

## Features

- **Tool Directory**: Browse and discover AI tools across multiple categories
- **User Authentication**: Secure registration and login system with session management
- **Favorites System**: Save and manage favorite tools
- **AI Art Gallery**: Generative art showcase with multiple algorithms
- **Category Browsing**: Organized tools by category (Video Creation, Image Generation, Text & Writing, etc.)
- **Responsive Design**: Modern, mobile-friendly interface
- **Search & Filter**: Find tools quickly with search functionality

## Project Structure

```
ai-tools-hub/
├── css/
│   ├── style.css          # Main stylesheet
│   └── enhancements.css   # Additional styles and animations
├── js/
│   ├── main.js            # Core application logic
│   ├── data.js            # Tools database and categories
│   ├── enhancements.js    # UI enhancements and interactions
│   └── art-generator.js   # AI art generation algorithms
├── images/
│   └── og-image.svg       # Open Graph image
├── categories/
│   └── index.html         # Categories listing page
├── favorites/
│   └── index.html         # User favorites page
├── tool/
│   └── index.html         # Individual tool detail page
├── index.html             # Homepage
├── about.html             # About page
├── contact.html           # Contact page
├── login.html             # User login
├── register.html          # User registration
├── ai-art.html            # AI Art gallery
├── privacy-policy.html    # Privacy policy
├── terms.html             # Terms of service
├── 404.html               # Custom 404 page
├── robots.txt             # SEO robots file
├── sitemap.xml            # XML sitemap
├── server.js              # Express server with authentication
├── package.json           # Node.js dependencies
├── package-lock.json      # Dependency lock file
└── users.db               # SQLite database (created on first run)
```

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Server**
   ```bash
   npm start
   ```

   The server will start on `http://localhost:3000`

## Usage

### Accessing the Application

- **Home Page**: http://localhost:3000/index.html
- **Browse Categories**: http://localhost:3000/categories/index.html
- **AI Art Gallery**: http://localhost:3000/ai-art.html
- **Login**: http://localhost:3000/login.html
- **Register**: http://localhost:3000/register.html

### User Authentication

The application includes a complete authentication system:

- **Registration**: Create an account with username, email, and password
- **Login**: Authenticate with your credentials
- **Session Management**: Secure session-based authentication
- **Password Security**: Passwords are hashed using bcrypt

### API Endpoints

- `POST /api/register` - Register a new user
- `POST /api/login` - Authenticate a user
- `POST /api/logout` - End user session
- `GET /api/auth/status` - Check authentication status

## Categories

The directory includes tools across these categories:

- **Video Creation**: AI-powered video generation and editing tools
- **Image Generation**: Text-to-image and image manipulation tools
- **Text & Writing**: AI writing assistants and content generators
- **Audio & Speech**: Voice synthesis and audio processing tools
- **Coding & Development**: AI programming assistants and code generators
- **Research & Analysis**: Data analysis and research tools
- **Design & Creative**: Creative design and artistic tools
- **Productivity**: AI-powered productivity tools

## AI Art Generator

The project features a procedural art generator with:

- 5 generation algorithms (Flow Field, Neural Tree, Geometric, Wave, Cellular)
- 10 color palettes
- Animated art support
- Customizable style and count options

## Security Notes

- Passwords are hashed using bcrypt with a salt factor of 10
- Sessions are stored server-side with secure cookies
- In production, you should:
  - Change the session secret in `server.js`
  - Enable HTTPS and set `cookie: { secure: true }`
  - Use environment variables for sensitive configuration
  - Implement rate limiting for login attempts
  - Add CSRF protection

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js with Express
- **Database**: SQLite with better-sqlite3
- **Authentication**: bcrypt, express-session
- **Art Generation**: HTML5 Canvas

## License

This project is for educational and demonstration purposes.

## Support

For issues or questions, please refer to the contact page or open an issue in the project repository.
