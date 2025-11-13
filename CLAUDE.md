# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React + TypeScript application built with Vite that uses Google's Gemini AI for image generation and editing. The app provides two main features:
1. **Icon Generation**: Analyzes an uploaded image and generates 4 unique icon variations in different styles
2. **Image Editing**: Applies text-based edits to images using Gemini's multimodal capabilities

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm preview
```

## Environment Configuration

- API key must be set in `.env.local` as `GEMINI_API_KEY`
- The Vite config at vite.config.ts:14 maps `GEMINI_API_KEY` to `process.env.API_KEY` for use in the application
- Never commit `.env.local` or expose API keys

## Architecture

### Application Flow

The app follows a two-step AI workflow for icon generation (services/geminiService.ts:25-71):

1. **Analysis Phase**: Uses `gemini-2.5-flash` to analyze the uploaded image and generate a concise 5-10 word descriptive prompt
2. **Generation Phase**: Uses `imagen-4.0-generate-001` to generate 4 icon variations based on the analyzed prompt with different style modifiers:
   - Modern flat icon with vibrant colors
   - Minimalist line art (single color)
   - Isometric 3D with soft shadows
   - Abstract geometric with bold shapes

For image editing (services/geminiService.ts:74-97):
- Uses `gemini-2.5-flash-image` with `responseModalities: [Modality.IMAGE]` to apply text-based edits directly to images

### Component Structure

- **App.tsx**: Main container managing state (uploaded image, prompt, results, loading/error states) and coordinating the UI flow
- **components/**: Reusable UI components
  - ImageUploader: Handles file upload with drag-and-drop and preview
  - PromptInput: Text input for edit mode
  - ImageGrid: Displays generated/edited images in a responsive grid
  - Tabs: Switches between "generate" and "edit" modes
  - Icon: SVG icon component with sparkles, edit, and image icons
- **services/geminiService.ts**: All Gemini API interactions encapsulated here

### State Management

State is managed in App.tsx using React hooks:
- `activeTab`: Current mode ('generate' | 'edit')
- `imageFile`: Uploaded image as ImageFile type (contains File object, base64 string, and filename)
- `prompt`: User's edit instruction (only used in edit mode)
- `generatedImages`: Array of base64-encoded result images
- `isLoading`: Loading state during API calls
- `error`: Error message string

### Image Handling

Images are converted to base64 in the browser (App.tsx:22-37) and then transformed to the Gemini API format in `base64ToPart()` (services/geminiService.ts:11-22), which extracts the MIME type and data from the data URL.

## Key Technical Details

- **Build Tool**: Vite with React plugin
- **TypeScript**: Configured with JSX transform and path alias `@/*` for root-level imports
- **Styling**: Inline Tailwind-like CSS classes (dark theme with gray-900 background)
- **API SDK**: `@google/genai` package for Gemini API interactions
- **Port**: Development server runs on port 3000 (vite.config.ts:9)

## Common Development Patterns

- All Gemini API calls should go through services/geminiService.ts
- Components are functional components using TypeScript with explicit prop types
- Error handling pattern: catch errors, extract message if Error instance, display in UI
- Image results are returned as base64 data URLs for immediate display without server storage
