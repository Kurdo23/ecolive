import type { Session } from "@supabase/supabase-js";

class AuthSessionManager {
    private static _session: Session | null = null;

    static setSession(session: Session | null) {
        return this._session = session;
    }

    static getSession(): Session | null {
        return this._session;
    }

    static getAccessToken(): string | null {
        return this._session?.access_token ?? null;
    }

    static getUserId(): string | null {
        return this._session?.user?.id ?? null;
    }
}

export default AuthSessionManager;
