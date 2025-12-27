import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    CommonModule,
    NgbDropdownModule  // ✅ Plus d'erreur ici
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent implements OnInit {
  isAuthenticated = false;
  isAdmin = false;
  isClient = false;
  userName = '';
  clientId: number | null = null;

  constructor(public authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.isAuthenticated = !!user;
      this.isAdmin = this.authService.isAdmin();
      this.isClient = this.authService.isClient();
      this.userName = user?.nom || '';
      this.clientId = user?.clientId || null;
    });
  }

  logout(): void {
    this.authService.logout();
  }

  goToMyAccounts(): void {
    if (this.clientId) {
      this.router.navigate(['/client-accounts', this.clientId]);
    }
  }
}
