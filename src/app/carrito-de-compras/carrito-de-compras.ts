import { Component } from '@angular/core';
import { SupabaseService } from '../services/supabase';
import { Router, RouterLink } from '@angular/router';
import { ThemeSelector } from '../components/theme-selector/theme-selector';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-carrito-de-compras',
  imports: [RouterLink, ThemeSelector],
  templateUrl: './carrito-de-compras.html',
  styleUrl: './carrito-de-compras.css',
})
export class CarritoDeCompras {
  userEmail: string | undefined = '';
  userNombre: string = '';
  carritoItems: any[] = [];
  total: number = 0;

  constructor(private supabase: SupabaseService, private router: Router) { }

  async ngOnInit() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      this.router.navigate(['/login']);
    } else {
      this.userEmail = user.email;

      await Promise.all([
        this.cargarCarrito(),
        this.cargarPerfil(user.id)
      ]);
      this.actualizarTotal();
    }
  }

  async cargarPerfil(userId: string) {
    const { data, error } = await this.supabase.supabase
      .from('profiles')
      .select('nombre, apellido')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error al cargar perfil:', error);
      return;
    }

    if (data) {
      this.userNombre = [data.nombre, data.apellido].filter(Boolean).join(' ').trim();
    }
  }

  async cargarCarrito() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      this.carritoItems = [];
      return;
    }

    const { data, error } = await this.supabase.supabase
      .from('carrito')
      .select(`
        id,
        cantidad,
        imagen_id,
        productos (nombre, precio)
      `)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error al cargar carrito:', error);
    } else {
      this.carritoItems = data || [];
    }
  }

  actualizarTotal() {
    this.total = this.carritoItems.reduce((acc, item) => {
      return acc + ((item.productos?.precio ?? 0) * item.cantidad);
    }, 0);
  }

  async signOut() {
    const { error } = await this.supabase.supabase.auth.signOut();
    if (!error) {
      this.router.navigate(['/login']);
    }
  }

  async eliminarDelCarrito(itemId: string) {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: 'No podrás revertir esto',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar'
    });

    if (result.isConfirmed) {
      const { error } = await this.supabase.supabase
        .from('carrito')
        .delete()
        .eq('id', itemId);

      if (error) {
        console.error('Error al eliminar:', error);
        await Swal.fire('Error', 'No se pudo eliminar el producto', 'error');
      } else {
        await this.cargarCarrito();
        this.actualizarTotal();
        await Swal.fire({
          title: 'Producto eliminado del carrito de compras',
          icon: 'success'
        });
      }
    }
  }
}
