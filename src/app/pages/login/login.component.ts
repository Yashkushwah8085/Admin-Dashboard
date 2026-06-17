import { Component, signal, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  email = signal('');
  password = signal('');
  showPassword = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  isLoading = signal(false);

  togglePassword() {
    this.showPassword.update(v => !v);
  }

  fillAdminCredentials() {
    this.email.set('admin@admin.com');
    this.password.set('admin123');
    this.errorMessage.set('');
  }

  fillDemoUser() {
    // Fill the first user's email if available, otherwise aarav.sharma@example.com
    const users = this.authService.users();
    const emailToUse = users.length > 0 ? users[0].email : 'aarav.sharma@example.com';
    this.email.set(emailToUse);
    this.password.set('password123');
    this.errorMessage.set('');
  }

  onSubmit() {
    if (!this.email()) {
      this.errorMessage.set('Please enter your email address.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    
    // Simulate network delay
    setTimeout(() => {
      try {
        const success = this.authService.login(this.email());
        if (success) {
          this.successMessage.set('Login successful! Redirecting...');
          const current = this.authService.currentUser();
          
          setTimeout(() => {
            if (current?.email === 'admin@admin.com') {
              this.router.navigate(['/admin']);
            } else {
              // Standard user logs in, we can direct them to the admin dashboard too (as it's a frontend show)
              // or let them know they can access admin dashboard as admin@admin.com.
              // Let's redirect standard users to admin dashboard as well so they can see themselves,
              // but with a message or we can redirect to /admin directly since the user requested "user register kare toh admindashboard per show ho details".
              this.router.navigate(['/admin']);
            }
          }, 1000);
        } else {
          this.errorMessage.set('User not found. Try registering first or use admin@admin.com.');
          this.isLoading.set(false);
        }
      } catch (e: any) {
        this.errorMessage.set(e.message || 'An error occurred during login.');
        this.isLoading.set(false);
      }
    }, 1200);
  }
}
