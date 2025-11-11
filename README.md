# Fleet Tracking Dashboard

A real-time fleet tracking dashboard built with React, Vite, Tailwind CSS, Mapbox GL JS, Recharts, and Zustand. This application visualizes and simulates real-time trips of multiple vehicles, displaying both trip-level and fleet-level metrics with an interactive, responsive dashboard.

## 🚀 Features

- **Real-time Trip Simulation**: Simulate multiple vehicle trips with chronological event playback
- **Interactive Map**: Visualize vehicle positions, routes, and status using Mapbox GL JS
- **Playback Controls**: Play, pause, restart, and adjust playback speed (1×, 2×, 5×, 10×)
- **Trip Management**: View all trips with progress, status, distance, and speed information
- **Fleet Analytics**: Comprehensive metrics including:
  - Total, active, completed, and cancelled trips
  - Average fleet speed
  - Total distance covered
  - Trip status distribution (pie chart)
  - Average speed over time (line chart)
- **Responsive Design**: Mobile-friendly layout with Tailwind CSS
- **Performance Optimized**: Efficient handling of large datasets with batched updates

## 🛠️ Tech Stack

- **Framework**: React.js 18.2
- **Build Tool**: Vite 5.0
- **Styling**: Tailwind CSS 3.4
- **Map Integration**: Mapbox GL JS 3.0
- **Charts**: Recharts 2.10
- **State Management**: Zustand 4.4

## 📁 Project Structure

```
src/
├── components/
│   ├── Header.jsx          # Dashboard header
│   ├── Sidebar.jsx          # Trip list sidebar
│   ├── MapView.jsx          # Mapbox map component
│   ├── MetricsPanel.jsx    # Fleet metrics and charts
│   └── PlaybackControls.jsx # Simulation controls
├── hooks/
│   └── useSimulation.js    # Simulation logic hook
├── store/
│   └── useStore.js         # Zustand state management
├── utils/
│   ├── dataProcessor.js    # Data processing utilities
│   └── formatters.js       # Formatting utilities
├── data/
│   └── trips.json          # Sample trip data (5 trips)
├── App.jsx                  # Main application component
└── main.jsx                 # Application entry point
```

## 🌐 Live Demo

**Live Demo**: [Deploy your own instance](#-deployment) or run locally using the instructions below.

> **Note**: For the map to work, you'll need to add your own Mapbox access token. See [Getting Started](#-getting-started) for instructions.

## 🚦 Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn
- Mapbox account and access token ([Get one here](https://account.mapbox.com/))

### Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   VITE_MAPBOX_ACCESS_TOKEN=your_mapbox_access_token_here
   ```
   
   > **Note**: If no token is provided, the app will use a default public token (limited functionality).

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to `http://localhost:5173` (or the port shown in the terminal)

## 🎮 Usage

1. **Start Simulation**: Click the "Play" button to start the trip simulation
2. **Control Speed**: Use the speed buttons (1×, 2×, 5×, 10×) to adjust playback speed
3. **Pause/Resume**: Click "Pause" to freeze the simulation, then "Play" to resume
4. **Restart**: Click "Restart" to reset the simulation to the beginning
5. **Focus on Trip**: Click "Focus on Map" in the sidebar to center the map on a specific vehicle
6. **View Metrics**: Monitor fleet-level metrics and charts in the bottom panel

## 📊 Simulation Logic

The simulation processes events chronologically:

1. **Event Processing**: All trip events are sorted by timestamp and processed sequentially
2. **Real-time Updates**: Vehicle positions update as events are processed
3. **Metrics Calculation**: Fleet metrics are recalculated after each event batch
4. **Performance**: Updates are batched to prevent unnecessary re-renders

### Event Structure

Each event contains:
```json
{
  "timestamp": "2025-11-08T08:00:00Z",
  "location": { "lat": 12.9716, "lng": 77.5946 },
  "speed": 55,
  "status": "moving"
}
```

### Trip Statuses

- **Active/Moving**: Vehicle is currently in motion
- **Stopped**: Vehicle is stationary
- **Completed**: Trip has finished successfully
- **Cancelled**: Trip was cancelled

## 🏗️ Building for Production

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Preview the production build**:
   ```bash
   npm run preview
   ```

## 🚀 Deployment

### Deploy to Vercel

1. **Install Vercel CLI** (optional):
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```

3. **Set Environment Variables**:
   - Go to your Vercel project settings
   - Add `VITE_MAPBOX_ACCESS_TOKEN` with your Mapbox token

### Deploy to Netlify

1. **Via Netlify CLI**:
   ```bash
   npm i -g netlify-cli
   netlify deploy --prod
   ```

2. **Via Netlify Dashboard**:
   - Drag and drop the `dist` folder to Netlify
   - Or connect your Git repository

3. **Set Environment Variables**:
   - Go to Site settings > Build & deploy > Environment variables
   - Add `VITE_MAPBOX_ACCESS_TOKEN` with your Mapbox token

### Environment Variables for Deployment

Make sure to set `VITE_MAPBOX_ACCESS_TOKEN` in your deployment platform's environment variables section.

## 🎨 Customization

### Adding More Trips

Edit `src/data/trips.json` to add more trips. Each trip should follow this structure:

```json
{
  "tripId": "T6",
  "tripName": "New Trip",
  "status": "active",
  "events": [
    {
      "timestamp": "2025-11-08T08:00:00Z",
      "location": { "lat": 12.9716, "lng": 77.5946 },
      "speed": 0,
      "status": "stopped"
    }
    // ... more events
  ]
}
```

### Styling

The application uses Tailwind CSS. Modify `tailwind.config.js` to customize the theme, or edit component classes directly.

## 🧪 Testing

- Test playback controls at different speeds
- Verify metrics update correctly during simulation
- Check map markers and routes render properly
- Test responsive design on mobile devices
- Validate performance with large datasets

## 📝 Notes

- The sample data includes 5 trips with varying event counts
- Mapbox requires an API key for full functionality (free tier available)
- The simulation processes events in chronological order
- Fleet metrics update in real-time as events are processed

## 🔧 Troubleshooting

### Map not loading
- Ensure `VITE_MAPBOX_ACCESS_TOKEN` is set correctly
- Check browser console for Mapbox errors
- Verify Mapbox account has sufficient quota

### Simulation not starting
- Check browser console for errors
- Ensure trip data is loaded correctly
- Verify all dependencies are installed

### Performance issues
- Reduce playback speed
- Check browser DevTools for performance bottlenecks
- Consider reducing event count in sample data

## 📄 License

This project is open source and available for educational and commercial use.

## 🙏 Acknowledgments

- [Mapbox](https://www.mapbox.com/) for map services
- [Recharts](https://recharts.org/) for charting
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Vite](https://vitejs.dev/) for build tooling

---

**Built with ❤️ using React, Vite, and modern web technologies**

