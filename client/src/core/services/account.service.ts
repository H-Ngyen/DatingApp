import { inject, Injectable, signal } from '@angular/core';
import { Environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { User } from '../../types/user';

@Injectable({
  providedIn: 'root',
})
export class AccountService {
  private readonly baseUrl = Environment.apiUrl;
  private readonly http = inject(HttpClient);
  currentUser = signal<User | null>(null);
  constructor() {}

  login(model: any) {
    console.log(this.baseUrl);

    return this.http.post(this.baseUrl + 'account/login', model).pipe(
      tap((response: User) => {
        const user = response;
        if (user) {
          this.setCurrentUser(user);
        }
      })
    );
  }

  setCurrentUser(user: User) {
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUser.set(user);
  }

  logout() {
    localStorage.removeItem('user');
    this.setCurrentUser(null);
  }
}
