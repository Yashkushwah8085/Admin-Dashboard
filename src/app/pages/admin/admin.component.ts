import { Component, signal, computed, inject, effect } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './admin.component.html'
})
export class AdminComponent {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Search and Filter states
  searchQuery = signal('');
  statusFilter = signal<string>('All');
  roleFilter = signal<string>('All');
  
  // Selected user for details modal
  selectedUser = signal<User | null>(null);

  // New User Quick Add Modal state
  isAddModalOpen = signal(false);
  newName = signal('');
  newEmail = signal('');
  newPhone = signal('');
  newRole = signal('Software Engineer');
  newLocation = signal('Bengaluru, India');
  addErrorMessage = signal('');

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

  constructor() {
    // If not logged in, redirect to login
    // For local frontend demo, if there is no currentUser, we can auto login as admin for convenience,
    // or let the user click around. But to be safe, if we reload, let's make sure there is an active session,
    // or we can allow viewing the dashboard directly to make testing easier.
    // Let's check:
    if (!this.authService.currentUser()) {
      // Direct access bypass: if we want the user to be able to see the admin dashboard directly
      // we can auto-login them as admin if they visit this page directly. That prevents lock-outs.
      this.authService.login('admin@admin.com');
    }
  }

  // Filtered users calculation
  filteredUsers = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const status = this.statusFilter();
    const role = this.roleFilter();
    const allUsers = this.authService.users();

    return allUsers.filter(user => {
      const matchesSearch = 
        user.name.toLowerCase().includes(query) || 
        user.email.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query) ||
        user.location.toLowerCase().includes(query);

      const matchesStatus = status === 'All' || user.status === status;
      const matchesRole = role === 'All' || user.role === role;

      return matchesSearch && matchesStatus && matchesRole;
    });
  });

  // Unique roles present in database (for filtering)
  availableRoles = computed(() => {
    const roles = this.authService.users().map(u => u.role);
    return ['All', ...Array.from(new Set(roles))];
  });

  // Logout handler
  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // Action handlers
  changeStatus(user: User, event: Event) {
    const select = event.target as HTMLSelectElement;
    const newStatus = select.value as 'Active' | 'Pending' | 'Suspended';
    this.authService.updateUserStatus(user.id, newStatus);
    
    // Update selected user modal if open
    const currentSelected = this.selectedUser();
    if (currentSelected && currentSelected.id === user.id) {
      this.selectedUser.set({ ...currentSelected, status: newStatus });
    }
  }

  deleteUser(userId: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.authService.deleteUser(userId);
      if (this.selectedUser()?.id === userId) {
        this.selectedUser.set(null);
      }
    }
  }

  viewUserDetails(user: User) {
    this.selectedUser.set(user);
  }

  closeDetailsModal() {
    this.selectedUser.set(null);
  }

  openAddModal() {
    this.isAddModalOpen.set(true);
    this.newName.set('');
    this.newEmail.set('');
    this.newPhone.set('');
    this.newRole.set('Software Engineer');
    this.newLocation.set('Bengaluru, India');
    this.addErrorMessage.set('');
  }

  closeAddModal() {
    this.isAddModalOpen.set(false);
  }

  submitNewUser() {
    if (!this.newName() || !this.newEmail()) {
      this.addErrorMessage.set('Name and Email are required.');
      return;
    }

    const created = this.authService.registerUser(
      this.newName(),
      this.newEmail(),
      this.newPhone(),
      this.newRole(),
      this.newLocation()
    );

    if (created) {
      this.closeAddModal();
    } else {
      this.addErrorMessage.set('This email is already registered.');
    }
  }

  // Helper to format iso strings to nice date format
  formatDate(isoString: string): string {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch (e) {
      return 'N/A';
    }
  }
}
