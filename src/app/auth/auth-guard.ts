import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { SupabaseService } from '../services/supabase';

export const authGuard: CanActivateFn = async () => {
  const supabase = inject(SupabaseService);
  const router = inject(Router);

  const { data: { user }, error } = await supabase.supabase.auth.getUser();

  if (error || !user) {
    return router.createUrlTree(['/login']);
  }

  return true;
};
