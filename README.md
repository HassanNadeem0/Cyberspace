# IP Tracker Pro

A professional-grade IP address tracking application with authentication, geolocation, network tracing, and hospital finder features.

## Features

### 🔐 Authentication System
- User registration and login
- JWT-based authentication
- Secure password hashing
- User profile management
- Search history tracking

### 🌍 IP Geolocation
- Real-time IP address lookup
- Detailed location information (city, region, country)
- ISP and timezone data
- Interactive map visualization
- Coordinate display

### 🛣️ Network Tracing
- Traceroute functionality
- Visual route mapping
- Hop-by-hop analysis
- Distance calculations
- Network infrastructure visualization

### 🏥 Hospital Finder
- Nearby hospital locations
- Distance calculations
- Route planning
- Real-time location tracking

### 📱 Responsive Design
- Mobile-friendly interface
- Modern UI/UX design
- Smooth animations
- Cross-platform compatibility

## Tech Stack

### Frontend
- **React 19** - Modern React with hooks
- **Vite** - Fast build tool
- **Leaflet** - Interactive maps
- **Framer Motion** - Smooth animations
- **React Icons** - Icon library
- **React Hot Toast** - Notifications

### Backend
- **Flask** - Python web framework
- **SQLAlchemy** - Database ORM
- **JWT** - Authentication tokens
- **Flask-CORS** - Cross-origin support
- **SQLite** - Database (production-ready)

## Installation

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- pip (Python package manager)

### Backend Setup

1. Navigate to the Flask directory:
```bash
cd flask
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
```bash
# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

4. Install Python dependencies:
```bash
pip install -r requirements.txt
```

5. Run the Flask server:
```bash
python tracker.py
```

The backend will be available at `http://localhost:5000`

### Frontend Setup

1. Install Node.js dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

### 1. Registration/Login
- Create a new account or log in with existing credentials
- All features require authentication

### 2. IP Tracking
- Enter an IP address or domain name
- View detailed geolocation information
- See the location on an interactive map

### 3. Network Tracing
- Click "Trace Route" to see network path
- Visualize the route on a world map
- View hop-by-hop information

### 4. Hospital Finder
- Click "Nearby Hospitals" to find medical facilities
- View distances and get directions
- Real-time location tracking

### 5. Profile Management
- View your search history
- Manage account information
- Track your usage

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/profile` - Get user profile (protected)

### IP Services
- `GET /api/ip:<ip>` - Traceroute for IP address (protected)
- `GET /api/domain:<domain>` - DNS resolution (protected)
- `GET /api/search-history` - User search history (protected)
- `GET /api/health` - Health check

## Environment Variables

Create a `.env` file in the `flask` directory:

```env
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
```

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- CORS protection
- Input validation
- SQL injection prevention
- XSS protection

## Database Schema

### Users Table
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email
- `password_hash` - Hashed password
- `created_at` - Account creation date
- `is_active` - Account status
- `role` - User role

### Search History Table
- `id` - Primary key
- `user_id` - Foreign key to users
- `query` - Search query
- `query_type` - IP or domain
- `result` - JSON result data
- `created_at` - Search timestamp

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue on GitHub.

## Screenshots

[Add screenshots here showing the main features]

## Roadmap

- [ ] Dark mode support
- [ ] Advanced analytics
- [ ] API rate limiting
- [ ] User roles and permissions
- [ ] Export functionality
- [ ] Real-time notifications
- [ ] Mobile app version
