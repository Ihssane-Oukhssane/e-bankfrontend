import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';
  loading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    console.log('🔘 Submit clicked');
    console.log('📋 Form valid:', this.loginForm.valid);

    if (this.loginForm.invalid) {
      console.warn('⚠️ Form invalid');
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    // ✅ Le backend attend "username", pas "email"
    const credentials = {
      username: this.loginForm.value.email,
      password: this.loginForm.value.password
    };

    console.log('🔐 Attempting login with:', credentials.username);

    this.authService.login(credentials).subscribe({
      next: (response) => {
        console.log('✅ Login successful:', response);
        this.loading = false;

        // Attendre que les données soient sauvegardées
        setTimeout(() => {
          const user = this.authService.getCurrentUser();
          console.log('👤 Current user:', user);
          console.log('🎭 User roles:', user?.roles);

          if (this.authService.isAdmin()) {
            console.log('→ Redirecting to dashboard');
            this.router.navigate(['/dashboard']);
          } else if (this.authService.isClient()) {
            console.log('→ Redirecting to client-accounts');
            this.router.navigate(['/client-accounts', user.clientId || user.id]);
          } else {
            console.warn('⚠️ No valid role found');
            this.errorMessage = 'Rôle utilisateur non reconnu';
          }
        }, 100);
      },
      error: (error) => {
        console.error('❌ Login error:', error);
        this.loading = false;
        this.errorMessage = error.error?.message || 'Email ou mot de passe incorrect';
      }
    });
  }
}
