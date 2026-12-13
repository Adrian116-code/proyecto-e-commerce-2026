import { Injectable } from '@angular/core';
import { SupabaseService } from './services/supabase';

@Injectable({
  providedIn: 'root',
})
export class Auth {

  constructor(private supabaseService: SupabaseService) {}

  signUp(email: string, pass: string) {
    return this.supabaseService.supabase.auth.signUp({ email, password: pass });
  }

  signIn(email: string, pass: string) {
    return this.supabaseService.supabase.auth.signInWithPassword({ email, password: pass });
  }

  signOut() {
    return this.supabaseService.supabase.auth.signOut();
  }

  get user() {
    return this.supabaseService.supabase.auth.getUser();
  }

}
