import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountService } from '../../core/services/account.service';
import { NgbDropdownToggle, NgbDropdown, NgbDropdownMenu } from '@ng-bootstrap/ng-bootstrap';
import { User } from '../../types/user';

@Component({
  selector: 'app-nav',
  imports: [FormsModule, NgbDropdown, NgbDropdownToggle, NgbDropdownMenu],
  templateUrl: './nav.html',
  styleUrl: './nav.css',
})
export class Nav implements OnInit {
  private model: any = {};
  loggedIn: boolean;
  accountService = inject(AccountService);
  currentUser = signal<User | null>(null);

  ngOnInit(): void {
    this.currentUser = this.accountService.currentUser;
  }
  login() {
    this.accountService.login(this.model).subscribe({
      next: (response) => {
        console.log(response);
        this.loggedIn = true;
      },
      error: (error) => {
        console.log(error);
      },
    });
  }

  logout() {
    this.accountService.logout();
    this.loggedIn = false;
  }
}
