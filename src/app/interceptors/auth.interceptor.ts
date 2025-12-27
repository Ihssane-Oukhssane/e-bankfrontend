import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  // Ne pas ajouter le token pour les requêtes de login
  if (req.url.includes('/api/auth/login')) {
    return next(req);
  }

  console.log('🔐 Interceptor - Request to:', req.url);
  console.log('🔐 Token present:', !!token);

  // Ajouter le token à toutes les requêtes
  if (token) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(cloned).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('❌ HTTP Error:', error.status, error.message);

        // Rediriger vers login uniquement en cas d'erreur 401
        if (error.status === 401) {
          console.log('🚪 Token invalid/expired - Clearing storage');
          localStorage.removeItem('token');
          localStorage.removeItem('currentUser');
          router.navigate(['/login']);
        }

        return throwError(() => error);
      })
    );
  }

  console.warn('⚠️ No token - Request will fail if protected');
  return next(req);
};
