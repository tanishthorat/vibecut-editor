# Ascension Studio

[![Website](https://img.shields.io/website?url=https%3A%2F%2Fwww.ascensions.studio)](https://www.ascensions.studio)

An video editing platform that enables creators to transform ideas into cinematic content. Built with Next.js 15, and modern web technologies for a seamless editing experience.

## Features

- **Video Editor**: Timeline-based editing with drag-and-drop, text overlays, and media management
- **Project Management**: Create, save, and organize video projects with thumbnails
- **Audio Integration**: Synchronized audio tracks with waveform visualization
- **Text Effects**: Customizable fonts (Google Fonts), colors, shadows, and animations
- **Media Library**: Upload and manage images, videos, and audio files
- **Real-time Preview**: Live preview with Remotion Player and composition rendering
- **Export Options**: Multiple resolution and quality settings for video output

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **UI**: HeroUI v2, Tailwind CSS, Framer Motion, GSAP
- **Video**: Remotion (composition & rendering), React Player
- **Audio**: WaveSurfer.js for waveform visualization
- **State**: Redux Toolkit with persistence middleware
- **Auth**: Firebase Authentication
- **Storage**: LocalStorage for projects, Firebase Storage for media
- **Fonts**: Google Fonts integration via @remotion/google-fonts

## Setup

```bash
# Install dependencies
yarn install

# Configure environment variables
cp .env.example .env
# Add your Firebase credentials

# Run development server
yarn dev

# Build for production
yarn build

# Start production server
yarn start
```

## Project Structure

```
app/
├── _auth/              # Authentication pages (signin/signup)
├── _dashboard/         # Dashboard layout with RouteGuard
├── _projects/          # Project listing and management
├── editor/[id]/        # Video editor workspace
├── profile/            # User profile and settings
├── privacy/            # Privacy policy page
├── help/               # Help center
└── api/                # API routes (render, upload, etc.)

components/
├── videoEdit/          # Editor components (timeline, tools, preview)
├── timeline/           # Timeline tracks and items
├── modals/             # Dialogs (export, save, render)
├── navbar.tsx          # Main navigation
└── RouteGuard.tsx      # Protected route wrapper

store/
├── slices/
│   ├── editingSlice.ts      # Editor state (tracks, items, tools)
│   ├── videoProjectSlice.ts # Project management
│   ├── simpleAuthSlice.ts   # Authentication state
│   └── mediaSlice.ts        # Media library
└── middleware/
    └── persistenceMiddleware.ts # Auto-save to localStorage

remotion/
├── composition.tsx     # Main video composition
├── Layer.tsx           # Render layers (text, image, video)
└── Timeline.tsx        # Timeline rendering
```

## Key Functionality

- **Timeline Editor**: Multi-track timeline with drag-drop, split, crop, and speed controls
- **Text Overlays**: Add animated text with custom fonts, sizes, colors, and shadows
- **Media Management**: Upload images/videos, organize in library, drag onto timeline
- **Audio Sync**: Add background music with waveform display and volume controls
- **Real-time Preview**: Remotion Player shows live composition updates at 30 FPS
- **Auto-save**: Projects automatically persist to localStorage
- **Export**: Render videos with quality/resolution options via API routes

## Contact

**Support**: tanishthorat02@gmail.com

## License

MIT License
