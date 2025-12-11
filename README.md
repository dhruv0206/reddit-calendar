# Reddit Content Calendar Generator

**AI-powered content planning tool for organic Reddit marketing**

Generate natural-sounding posts and comment threads that drive engagement and inbound traffic.

---

## Features

| Feature | Description |
|---------|-------------|
| **AI-Powered Content** | Uses Google Gemini 2.5 Pro to generate unique, natural-sounding posts and comments |
| **Weekly Calendar Generation** | Create structured content calendars with posts and threaded comments |
| **Persona Management** | Create and manage multiple Reddit personas with unique backgrounds |
| **Keyword Targeting** | Target specific search queries for SEO and discoverability |
| **Quality Scoring** | Automatic quality evaluation (0-100) to catch suspicious patterns |
| **Export Options** | Export as CSV or copy to clipboard for easy scheduling |
| **Persistent Storage** | All settings saved locally in browser storage |
| **Dark Mode UI** | Modern, eye-friendly dark interface |

---

## Quick Start

### Prerequisites

- **Node.js** 18.0 or higher
- **npm** or **yarn** package manager
- **Gemini API Key** (free) - [Get one here](https://aistudio.google.com/app/apikey)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/reddit-calendar-app.git

# Navigate to project directory
cd reddit-calendar-app

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Setting Up Gemini AI

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key
5. Open the app → Click **Settings** → Paste your API key → **Save**

> **Note:** The app works without an API key using fallback templates, but AI generation produces much better, more varied content.

---

## Usage Guide

### Step 1: Configure Company Info

Enter your product/company details in the **Company** section:

| Field | Description | Example |
|-------|-------------|---------|
| **Name** | Product or company name | Slideforge |
| **Description** | What your product does | AI-powered presentation tool |
| **Posts Per Week** | Number of posts to generate | 3-4 (recommended) |

### Step 2: Create Personas

Create **2 or more** Reddit personas with diverse backgrounds:

```
Username: riley_ops
Info: I am Riley Hart, the head of operations at a SaaS startup 
      that has grown fast. I'm always looking for tools to streamline 
      our workflows and save time on repetitive tasks.
```

> **Best Practice:** Create personas with different jobs, industries, and communication styles for authentic conversations.

### Step 3: Add Target Keywords

Add search queries your audience might use:

- `best ai presentation maker`
- `alternatives to PowerPoint`
- `pitch deck generator`
- `how to make slides faster`

### Step 4: Select Subreddits

Choose relevant subreddits where your target audience participates:

- Maximum **2 posts per subreddit per week** (avoids spam detection)
- Mix broad and niche subreddits for better reach

### Step 5: Generate & Review

1. Click **"Generate Content Calendar"**
2. Review the generated posts and comments
3. Check the **Quality Score** (aim for 80+)
4. Export as **CSV** or **copy to clipboard**

---

## Algorithm Details

### Post Distribution

- Posts spread evenly across the week (not clustered)
- Personas rotate to avoid repetitive patterns
- 2-4 keywords selected per post
- Subreddit limits enforced (max 2 posts/subreddit/week)

### Comment Threading

- 2-4 comments generated per post
- Realistic reply chains with parent-child relationships
- Product mentioned in only 25-50% of comments
- No back-to-back comments from same persona
- Post author can "thank" commenters naturally

### Quality Checks

| Check | Penalty |
|-------|---------|
| Too many posts in one subreddit | -10 points |
| All posts from same persona | -15 points |
| Product mentioned too often (>50%) | -15 points |
| Product mentioned too rarely (<25%) | -10 points |
| Repetitive post titles | -10 points |
| Back-to-back same commenter | -5 points |

---

## Project Structure

```
reddit-calendar-app/
├── public/                  # Static assets
├── src/
│   ├── components/
│   │   ├── Header.jsx              # App header with settings
│   │   ├── InputPanel.jsx          # Company, personas, keywords input
│   │   ├── CalendarOutput.jsx      # Generated calendar display
│   │   ├── SettingsModal.jsx       # API key configuration
│   │   └── GenerationProgress.jsx  # Loading indicator
│   ├── services/
│   │   ├── geminiService.js        # Google Gemini AI integration
│   │   └── calendarService.js      # Core generation algorithm
│   ├── store/
│   │   └── useStore.js             # Zustand state management
│   ├── App.jsx                     # Main application component
│   ├── main.jsx                    # Entry point
│   └── index.css                   # Global styles (Tailwind)
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| [React 18](https://react.dev/) | UI Framework |
| [Vite 5](https://vitejs.dev/) | Build Tool & Dev Server |
| [Tailwind CSS 3](https://tailwindcss.com/) | Utility-first Styling |
| [Zustand](https://zustand-demo.pmnd.rs/) | State Management |
| [Google Gemini AI](https://ai.google.dev/) | Content Generation |
| [Lucide React](https://lucide.dev/) | Icon Library |

---

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel --prod
```

### Netlify

```bash
npm run build
# Upload the 'dist' folder to Netlify
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
RUN npm install -g serve
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

### Manual Deployment

```bash
npm run build
# Deploy the 'dist' folder to any static hosting service
# (AWS S3, GitHub Pages, Firebase Hosting, etc.)
```

---

## Privacy & Security

- **No server-side storage** - All data stays in your browser
- **API key stored locally** - Never sent to any server except Google's API
- **No tracking or analytics** - Your content plans are private
- **Open source** - Audit the code yourself

---

## Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Development

```bash
# Run development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

---

## License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- [Google Gemini AI](https://ai.google.dev/) - Powering intelligent content generation
- [Tailwind CSS](https://tailwindcss.com/) - Beautiful utility-first styling
- [Zustand](https://github.com/pmndrs/zustand) - Simple, elegant state management
