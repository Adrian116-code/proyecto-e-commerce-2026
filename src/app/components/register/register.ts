import { Component } from '@angular/core';
import { Auth } from '../../auth';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ThemeSelector } from '../theme-selector/theme-selector';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, ThemeSelector],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  email = '';
  password = '';

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  async signUp() {
    const { error } = await this.auth.signUp(this.email, this.password);

    if (error) {
      alert('Error en el registro: ' + error.message);
    } else {
      alert('¡Registro exitoso! Revisa tu correo para confirmar.');
      this.router.navigate(['/login']);
    }
  }
}