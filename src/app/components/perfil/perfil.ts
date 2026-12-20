import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../services/supabase';
import { ThemeSelector } from '../theme-selector/theme-selector';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-perfil',
  imports: [FormsModule, RouterLink, ThemeSelector],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil implements OnInit {
  email: string = '';
  nombre: string = '';
  apellido: string = '';
  telefono: string = '';
  cargando: boolean = true;
  guardando: boolean = false;

  constructor(private supabase: SupabaseService, private router: Router) {}

  async ngOnInit() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.email = user.email ?? '';
    this.telefono = user.user_metadata?.['telefono'] ?? '';

    try {
      const { data, error } = await this.supabase.supabase
        .from('profiles')
        .select('nombre, apellido')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error al cargar perfil:', error);
      } else if (data) {
        this.nombre = data.nombre ?? '';
        this.apellido = data.apellido ?? '';
      }
    } finally {
      this.cargando = false;
    }
  }

  async guardarPerfil() {
    if (this.guardando) return;

    const nombreLimpio = this.nombre.trim();
    const apellidoLimpio = this.apellido.trim();
    const telefonoLimpio = String(this.telefono ?? '').trim();

    if (!nombreLimpio || !apellidoLimpio) {
      await Swal.fire('Campos requeridos', 'Por favor ingresa tu nombre y apellido.', 'warning');
      return;
    }

    const { data: { user } } = await this.supabase.supabase.auth.getUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.guardando = true;
    try {
      let { data, error } = await this.supabase.supabase
        .from('profiles')
        .update({
          nombre: nombreLimpio,
          apellido: apellidoLimpio
        })
        .eq('id', user.id)
        .select();

      if (!error && (!data || data.length === 0)) {
        const insertResult = await this.supabase.supabase
          .from('profiles')
          .insert([{
            id: user.id,
            email: user.email,
            nombre: nombreLimpio,
            apellido: apellidoLimpio
          }])
          .select();
        data = insertResult.data;
        error = insertResult.error;
      }

      if (error) {
        console.error('Error al actualizar perfil:', error);
        await Swal.fire('Error', error.message || 'No se pudieron guardar tus datos.', 'error');
        return;
      }

      const { error: errorMetadata } = await this.supabase.supabase.auth.updateUser({
        data: { telefono: telefonoLimpio }
      });

      if (errorMetadata) {
        console.error('Error al actualizar teléfono:', errorMetadata);
        await Swal.fire('Aviso', 'Se guardó nombre y apellido, pero no el teléfono.', 'warning');
        return;
      }

      this.nombre = nombreLimpio;
      this.apellido = apellidoLimpio;
      this.telefono = telefonoLimpio;

      await Swal.fire({
        title: 'Perfil actualizado',
        text: 'Tus datos personales se guardaron correctamente.',
        icon: 'success'
      });
    } finally {
      this.guardando = false;
    }
  }
}
