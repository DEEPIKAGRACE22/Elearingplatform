import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  model = {
    email: '',
    password: ''
  };

  constructor(
    private readonly userService: UserService,
    private readonly snackBar: MatSnackBar,
    private readonly router: Router
  ) {}

  submit(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    this.userService.login(this.model.email, this.model.password).subscribe((student) => {
      if (!student) {
        this.snackBar.open('Invalid email or password', 'Close', { duration: 3000 });
        return;
      }

      this.snackBar.open('Login successful', 'Close', { duration: 2500 });
      this.router.navigate(['/dashboard']);
    });
  }
}
