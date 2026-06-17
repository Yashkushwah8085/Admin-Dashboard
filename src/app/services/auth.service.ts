import { Injectable, signal, computed } from '@angular/core';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  location: string;
  avatar: string;
  registeredAt: string;
  status: 'Active' | 'Pending' | 'Suspended';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'premium_app_users';
  private readonly CURRENT_USER_KEY = 'premium_app_current_user';

  private readonly defaultUsers: User[] = [
    {
      id: 'usr-1',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      phone: '+91 98765 43210',
      role: 'Product Designer',
      location: 'New Delhi, India',
      avatar:
        'https://ui-avatars.com/api/?name=Aarav+Sharma&background=0f172a&color=ffffff&size=256',
      registeredAt: '2026-06-01T10:30:00Z',
      status: 'Active'
    },
    {
      id: 'usr-2',
      name: 'Sarah Jenkins',
      email: 'sarah.j@example.com',
      phone: '+1 (555) 234-5678',
      role: 'Lead Architect',
      location: 'San Francisco, USA',
      avatar:
        'https://ui-avatars.com/api/?name=Sarah+Jenkins&background=7c3aed&color=ffffff&size=256',
      registeredAt: '2026-06-03T14:15:00Z',
      status: 'Active'
    },
    {
      id: 'usr-3',
      name: 'Vikram Mehta',
      email: 'vikram.mehta@example.com',
      phone: '+91 99887 76655',
      role: 'DevOps Engineer',
      location: 'Mumbai, India',
      avatar:
        'https://ui-avatars.com/api/?name=Vikram+Mehta&background=0891b2&color=ffffff&size=256',
      registeredAt: '2026-06-05T09:45:00Z',
      status: 'Pending'
    },
    {
      id: 'usr-4',
      name: 'Elena Rostova',
      email: 'elena.r@example.com',
      phone: '+44 20 7946 0958',
      role: 'Security Specialist',
      location: 'London, UK',
      avatar:
        'https://ui-avatars.com/api/?name=Elena+Rostova&background=be185d&color=ffffff&size=256',
      registeredAt: '2026-06-06T16:20:00Z',
      status: 'Active'
    },
    {
      id: 'usr-5',
      name: 'Kabir Verma',
      email: 'kabir.v@example.com',
      phone: '+91 91234 56789',
      role: 'QA Engineer',
      location: 'Bengaluru, India',
      avatar:
        'https://ui-avatars.com/api/?name=Kabir+Verma&background=ea580c&color=ffffff&size=256',
      registeredAt: '2026-06-07T11:05:00Z',
      status: 'Suspended'
    }
  ];
                   
  private usersSignal = signal<User[]>(this.loadUsers());
  private currentUserSignal = signal<User | null>(this.loadCurrentUser());

  readonly users = this.usersSignal.asReadonly();
  readonly currentUser = this.currentUserSignal.asReadonly();

  readonly totalUsersCount = computed(
    () => this.usersSignal().length
  );

  readonly activeUsersCount = computed(
    () =>
      this.usersSignal().filter(
        user => user.status === 'Active'
      ).length
  );

  readonly pendingUsersCount = computed(
    () =>
      this.usersSignal().filter(
        user => user.status === 'Pending'
      ).length
  );

  readonly suspendedUsersCount = computed(
    () =>
      this.usersSignal().filter(
        user => user.status === 'Suspended'
      ).length
  );

  private loadUsers(): User[] {
    const data = localStorage.getItem(this.STORAGE_KEY);

    if (data) {
      try {
        return JSON.parse(data);
      } catch (error) {
        console.error(
          'Error parsing users from localStorage',
          error
        );
      }
    }

    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(this.defaultUsers)
    );

    return this.defaultUsers;
  }

  private loadCurrentUser(): User | null {
    const data = localStorage.getItem(
      this.CURRENT_USER_KEY
    );

    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        return null;
      }
    }

    return null;
  }

  registerUser(
    name: string,
    email: string,
    phone: string,
    role: string,
    location: string
  ): User | null {

    const currentUsers = this.usersSignal();

    const userExists = currentUsers.some(
      user =>
        user.email.toLowerCase() ===
        email.toLowerCase()
    );

    if (userExists) {
      return null;
    }

    const avatar =
      `https://ui-avatars.com/api/?name=${encodeURIComponent(
        name
      )}&background=0f172a&color=ffffff&size=256&bold=true`;

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name,
      email,
      phone: phone || '+91 99999 88888',
      role: role || 'Member',
      location: location || 'India',
      avatar,
      registeredAt: new Date().toISOString(),
      status: 'Active'
    };

    const updatedUsers = [
      newUser,
      ...currentUsers
    ];

    this.usersSignal.set(updatedUsers);

    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(updatedUsers)
    );

    return newUser;
  }

  login(email: string): boolean {

    const user = this.usersSignal().find(
      u =>
        u.email.toLowerCase() ===
        email.toLowerCase()
    );

    if (
      email.toLowerCase() ===
      'admin@admin.com'
    ) {

      const adminUser: User = {
        id: 'admin-id',
        name: 'Administrator',
        email: 'admin@admin.com',
        phone: '+91 00000 00000',
        role: 'Administrator',
        location: 'HQ',
        avatar:
          'https://ui-avatars.com/api/?name=Administrator&background=111827&color=ffffff&size=256',
        registeredAt:
          new Date().toISOString(),
        status: 'Active'
      };

      this.currentUserSignal.set(adminUser);

      localStorage.setItem(
        this.CURRENT_USER_KEY,
        JSON.stringify(adminUser)
      );

      return true;
    }

    if (user) {

      if (user.status === 'Suspended') {
        throw new Error(
          'Your account is suspended. Please contact administrator.'
        );
      }

      this.currentUserSignal.set(user);

      localStorage.setItem(
        this.CURRENT_USER_KEY,
        JSON.stringify(user)
      );

      return true;
    }

    return false;
  }

  logout(): void {
    this.currentUserSignal.set(null);

    localStorage.removeItem(
      this.CURRENT_USER_KEY
    );
  }

  deleteUser(userId: string): void {

    const updatedUsers =
      this.usersSignal().filter(
        user => user.id !== userId
      );

    this.usersSignal.set(updatedUsers);

    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(updatedUsers)
    );
  }

  updateUserStatus(
    userId: string,
    status: 'Active' | 'Pending' | 'Suspended'
  ): void {

    const updatedUsers =
      this.usersSignal().map(user =>
        user.id === userId
          ? { ...user, status }
          : user
      );

    this.usersSignal.set(updatedUsers);

    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(updatedUsers)
    );
  }

  getUserById(userId: string): User | undefined {
    return this.usersSignal().find(
      user => user.id === userId
    );
  }

  updateUser(
    userId: string,
    data: Partial<User>
  ): void {

    const updatedUsers =
      this.usersSignal().map(user =>
        user.id === userId
          ? {
              ...user,
              ...data
            }
          : user
      );

    this.usersSignal.set(updatedUsers);

    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(updatedUsers)
    );
  }
}