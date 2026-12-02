import { ENV_CONFIG, isSupabaseConfigured } from '@/constants/env';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/auth.schema';
import type { AuthTokenProvider } from '@/types/api';
import type { UserProfile } from '@/types/domain';

export interface AuthSession {
  accessToken: string;
  user: UserProfile;
}

export interface AuthActionResult {
  ok: boolean;
  requiresEmailVerification?: boolean;
  message: string;
  session?: AuthSession;
}

export interface SupabaseConfigurationState {
  configured: boolean;
  supabaseUrlPresent: boolean;
  publishableKeyPresent: boolean;
  phaseNotice: string;
}

class SupabaseAuthBoundary implements AuthTokenProvider {
  private currentSession: AuthSession | null = null;

  public getConfigurationState(): SupabaseConfigurationState {
    const supabaseUrlPresent = Boolean(ENV_CONFIG.supabaseUrl);
    const publishableKeyPresent = Boolean(ENV_CONFIG.supabasePublishableKey);
    const configured = isSupabaseConfigured();

    return {
      configured,
      supabaseUrlPresent,
      publishableKeyPresent,
      phaseNotice: configured
        ? 'Supabase environment variables detected. Connect @supabase/supabase-js client in Phase 2.'
        : 'Phase 1 Foundation: Supabase Auth is not connected yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY for Phase 2.',
    };
  }

  public async getAccessToken(): Promise<string | null> {
    return this.currentSession?.accessToken ?? null;
  }

  public getSession(): AuthSession | null {
    return this.currentSession;
  }

  public async signInWithPassword(values: LoginFormValues): Promise<AuthActionResult> {
    // Phase 1 boundary: never fabricate Supabase tokens or implement insecure local auth.
    void values;
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        message:
          'Authentication backend not connected (Phase 1). Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY and wire Supabase Auth in Phase 2.',
      };
    }

    return {
      ok: false,
      message:
        'Supabase configuration detected, and FastAPI session exchange will be activated in Phase 2.',
    };
  }

  public async signUp(values: RegisterFormValues): Promise<AuthActionResult> {
    void values;
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        requiresEmailVerification: true,
        message:
          'Registration form validated cleanly. Live account creation requires connecting Supabase Auth in Phase 2.',
      };
    }

    return {
      ok: false,
      requiresEmailVerification: true,
      message:
        'Registration validated. Connect @supabase/supabase-js signUp handler in Phase 2.',
    };
  }

  public async signOut(): Promise<void> {
    this.currentSession = null;
  }
}

export const supabaseAuthService = new SupabaseAuthBoundary();
