import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { Nav } from '../layouts/nav/nav';
import { AccountService } from '../core/services/account.service';
import { User } from '../types/user';

@Component({
  selector: 'app-root',
  imports: [Nav],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class AppComponent implements OnInit {
  title = 'The dating app';
  private users: any[] = [];
  private http = inject(HttpClient);
  private accountService = inject(AccountService);

  constructor() {}

  ngOnInit(): void {
    this.getUsers();
    this.setCurrentUser();
  }

  setCurrentUser () {
    const user: User = JSON.parse(localStorage.getItem('user'));
    this.accountService.setCurrentUser(user);
  }

  getUsers() {
    this.http.get<any[]>('https://localhost:5001/api/users').subscribe({
      next: (response) => {
        this.users = response;
        console.log(this.users);
      },

      error: (error) => {
        console.log(error);
      },
    });
  }
}
