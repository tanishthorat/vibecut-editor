# Ascension Studio

[![Website](https://img.shields.io/website?url=https%3A%2F%2Fwww.ascensions.studio)](https://www.ascensions.studio)

Ascension Studio is an AI-powered film studio platform that transforms creative ideas into cinematic content. Built with modern web technologies, it provides a seamless experience for creators to generate, edit, and share their visual stories.

## About

Ascension Studio is where imagination meets infinite runtime. Our platform enables creators to:
- Generate videos from simple prompts
- Create and edit music
- Generate and manipulate images
- Clone voices
- Apply motion tracking
- Transfer styles
- Edit with AI assistance
- Convert text to video

## Project Structure

```
Ascension-Studio-Frontend/
├── app/                    # Next.js app directory
│   ├── (auth)/            # Authentication flows
│   ├── (dashboard)/       # User dashboard
│   ├── api/               # API routes
│   ├── projects/          # Project management
│   ├── profile/           # User profiles
│   └── layout.tsx         # Root layout
├── components/            # Reusable components
│   ├── landing/          # Landing page components
│   ├── featureSection/   # Feature showcase
│   ├── profilePage/      # Profile components
│   ├── cards/            # Card components
│   ├── backgrounds/      # Background effects
│   └── headingText/      # Text components
├── contexts/             # React context providers
├── hooks/               # Custom React hooks
├── models/              # Data models
├── public/              # Static assets
├── styles/              # Global styles
├── types/               # TypeScript types
├── config/              # App configuration
└── utils/               # Utility functions
```

## Key Features

### Core Components
- **Landing Page**: Modern, animated interface with feature showcases
- **Dashboard**: User project management and creation interface
- **Profile System**: User profile management and settings
- **Project Management**: Create, edit, and manage video projects
- **Audio Processing**: Integrated audio player and processing
- **Animation System**: Smooth page transitions and UI animations

### Technical Features
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Type Safety**: Comprehensive TypeScript implementation
- **State Management**: Context-based state management
- **Error Handling**: Robust error boundaries and fallbacks
- **Performance**: Optimized loading and rendering
- **Accessibility**: WCAG compliant components
- **SEO**: Optimized meta tags and structure

## Technologies Used

### Core Framework
- [Next.js 15](https://nextjs.org/docs/getting-started) - React framework with server-side rendering
- [HeroUI v2](https://heroui.com/) - Modern UI component library
- [TypeScript](https://www.typescriptlang.org/) - Static type checking
- [React 19](https://react.dev/) - UI library

### Styling and UI
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Tailwind Variants](https://tailwind-variants.org) - Type-safe variants
- [Framer Motion](https://www.framer.com/motion/) - Animations
- [GSAP](https://greensock.com/gsap/) - Advanced animations
- [Lenis](https://github.com/studio-freight/lenis) - Smooth scrolling
- [Lucide React](https://lucide.dev/) - Icons
- [Geist](https://vercel.com/font) - Typography

### Audio and Media
- [WaveSurfer.js](https://wavesurfer.js.org/) - Audio visualization
- [React Player](https://github.com/cookpete/react-player) - Media player
- [PDF-Lib](https://pdf-lib.js.org/) - PDF handling
- [PDF2JSON](https://github.com/modesty/pdf2json) - PDF conversion
- [Mammoth](https://github.com/maladr0it/mammoth.js) - DOCX handling

### Development Tools
- [ESLint](https://eslint.org/) - Code linting
- [Prettier](https://prettier.io/) - Code formatting
- [PostCSS](https://postcss.org/) - CSS processing
- [TypeScript](https://www.typescriptlang.org/) - Type checking

## Development Guidelines

- Follow TypeScript best practices and maintain strict type checking
- Use functional components with React hooks for state management
- Implement proper error boundaries and error handling
- Write meaningful commit messages following conventional commits
- Keep components small, focused, and reusable
- Use proper naming conventions (PascalCase for components, camelCase for functions)
- Document complex logic and business rules
- Implement proper loading states and error handling
- Use proper code splitting and lazy loading
- Follow accessibility best practices (WCAG guidelines)
- Implement proper form validation and error messages
- Use proper state management patterns (Context API, custom hooks)
- Implement proper security measures (authentication, authorization)
- Use proper testing practices (unit tests, integration tests)
- Follow proper Git workflow and branching strategy

## Contact

- **Website**: [https://www.ascensions.studio](https://www.ascensions.studio)
- **Email**: [info@ascensions.studio](mailto:info@ascensions.studio)
- **GitHub**: [Ascension Studio](https://github.com/ascension-studio)

## License

Licensed under the [MIT license](https://github.com/heroui-inc/next-app-template/blob/main/LICENSE).
                