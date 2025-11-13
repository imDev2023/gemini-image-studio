// Environment variable validation and type-safe access

interface EnvironmentVariables {
  GEMINI_API_KEY: string;
  VITE_SUPABASE_URL: string;
  VITE_SUPABASE_ANON_KEY: string;
  VITE_MAGIC_LINK_REDIRECT_URL: string;
  VITE_STRIPE_PUBLISHABLE_KEY: string;
  VITE_STRIPE_PRICE_ID_500: string;
}

function getEnvVar(key: keyof EnvironmentVariables): string {
  const value = import.meta.env[key];

  if (!value && import.meta.env.PROD) {
    console.error(`Missing required environment variable: ${key}`);
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value || '';
}

function validateEnvironment(): void {
  const requiredVars: Array<keyof EnvironmentVariables> = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_STRIPE_PUBLISHABLE_KEY',
    'VITE_STRIPE_PRICE_ID_500',
  ];

  const missing: string[] = [];

  for (const varName of requiredVars) {
    if (!import.meta.env[varName]) {
      missing.push(varName);
    }
  }

  if (missing.length > 0 && import.meta.env.PROD) {
    throw new Error(
      `Missing required environment variables:\n${missing.join('\n')}\n\nPlease check your .env.production file.`
    );
  }

  // Warn about optional variables
  if (!import.meta.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY not set - image generation will not work');
  }

  if (!import.meta.env.VITE_MAGIC_LINK_REDIRECT_URL) {
    console.warn('VITE_MAGIC_LINK_REDIRECT_URL not set - using default');
  }
}

// Validate on import in production
if (import.meta.env.PROD) {
  validateEnvironment();
}

export const env = {
  GEMINI_API_KEY: getEnvVar('GEMINI_API_KEY'),
  VITE_SUPABASE_URL: getEnvVar('VITE_SUPABASE_URL'),
  VITE_SUPABASE_ANON_KEY: getEnvVar('VITE_SUPABASE_ANON_KEY'),
  VITE_MAGIC_LINK_REDIRECT_URL: getEnvVar('VITE_MAGIC_LINK_REDIRECT_URL'),
  VITE_STRIPE_PUBLISHABLE_KEY: getEnvVar('VITE_STRIPE_PUBLISHABLE_KEY'),
  VITE_STRIPE_PRICE_ID_500: getEnvVar('VITE_STRIPE_PRICE_ID_500'),
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
} as const;

export { validateEnvironment };
