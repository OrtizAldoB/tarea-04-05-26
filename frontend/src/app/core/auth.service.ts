import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  loggedIn = signal(false);
  profile = signal<any>(null);

  constructor(private http: HttpClient, private router: Router) {
    this.checkSession();
  }

  login(email: string, password: string) {
    return this.http.post('http://localhost:3000/auth/login', { email, password }, { withCredentials: true });
  }

  logout() {
    this.http.post('http://localhost:3000/auth/logout', {}).subscribe(() => {
      this.loggedIn.set(false);
      this.profile.set(null);
      this.router.navigate(['/login']);
    });
  }

  checkSession() {
    this.http.get('http://localhost:3000/auth/me', { withCredentials: true }).subscribe({
      next: (user) => {
        this.loggedIn.set(true);
        this.profile.set(user);
      },
      error: () => {
        this.loggedIn.set(false);
        this.profile.set(null);
      },
    });
  }
}
