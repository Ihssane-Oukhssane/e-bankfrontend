import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    const user = localStorage.getItem('currentUser');
    if (user) {
      try {
        this.currentUserSubject.next(JSON.parse(user));
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }
  }

  login(credentials: { username: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      tap((response: any) => {
        console.log('📦 Backend response:', response);

        if (response.token) {
          localStorage.setItem('token', response.token);

          // ✅ IMPORTANT : Le backend renvoie les données directement (pas dans response.user)
          const userData = {
            id: response.clientId || 1,
            nom: response.nom,
            email: response.email,
            username: response.email,
            roles: response.roles || [],
            clientId: response.clientId
          };

          console.log('💾 Saving user:', userData);
          console.log('🎭 Roles:', userData.roles);

          localStorage.setItem('currentUser', JSON.stringify(userData));
          this.currentUserSubject.next(userData);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getCurrentUser(): any {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) return null;

    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing user:', error);
      return null;
    }
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    const roles = user?.roles || [];

    console.log(`🎭 Checking role "${role}" in:`, roles);

    // Vérifier avec et sans le préfixe ROLE_
    const hasRole = roles.includes(role) ||
      roles.includes(role.replace('ROLE_', '')) ||
      roles.includes('ROLE_' + role);

    console.log(`→ Has role ${role}:`, hasRole);
    return hasRole;
  }

  isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN') || this.hasRole('ADMIN');
  }

  isClient(): boolean {
    return this.hasRole('ROLE_CLIENT') || this.hasRole('CLIENT');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
