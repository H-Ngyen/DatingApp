import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  title = 'The dating app';
  users: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.getUsers();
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
