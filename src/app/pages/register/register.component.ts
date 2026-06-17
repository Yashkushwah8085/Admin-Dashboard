import { Component, signal, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  name = signal('');
  email = signal('');
  phone = signal('');
  role = signal('Software Engineer');
  location = signal('Bengaluru, India');
  password = signal('');
  confirmPassword = signal('');
  
  showPassword = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  isLoading = signal(false);

  rolesList = [
    'Software Engineer',
    'Product Designer',
    'Product Manager',
    'QA Analyst',
    'DevOps Specialist',
    'Marketing Lead',
    'Data Scientist'
  ];

  locationsList = [
    'Bengaluru, India',
    'New Delhi, India',
    'Mumbai, India',
    'San Francisco, USA',
    'London, UK',
    'Singapore',
    'Tokyo, Japan'
  ];

  togglePassword() {
    this.showPassword.update(v => !v);
  }

  onSubmit() {
    if (!this.name() || !this.email() || !this.password()) {
      this.errorMessage.set('Please fill out all required fields.');
      return;
    }

    if (this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }

    if (this.password().length < 6) {
      this.errorMessage.set('Password must be at least 6 characters long.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    // Simulate network delay
    setTimeout(() => {
      try {
        const newUser = this.authService.registerUser(
          this.name(),
          this.email(),
          this.phone(),
          this.role(),
          this.location()
        );

        if (newUser) {
          this.successMessage.set('Registration successful! Redirecting to login...');
          setTimeout(() => {
            // Auto login after registration for seamless UX
            this.authService.login(this.email());
            this.router.navigate(['/admin']);
          }, 1500);
        } else {
          this.errorMessage.set('This email is already registered. Please login or use a different email.');
          this.isLoading.set(false);
        }
      } catch (e: any) {
        this.errorMessage.set(e.message || 'An error occurred during registration.');
        this.isLoading.set(false);
      }
    }, 1200);
  }
}
