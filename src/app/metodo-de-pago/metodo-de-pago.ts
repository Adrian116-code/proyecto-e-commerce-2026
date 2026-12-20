import { Component } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { SupabaseService } from '../services/supabase';
import { FormsModule } from '@angular/forms';
import { ThemeSelector } from '../components/theme-selector/theme-selector';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-metodo-de-pago',
  imports: [RouterLink, FormsModule, ThemeSelector],
  templateUrl: './metodo-de-pago.html',
  styleUrl: './metodo-de-pago.css',
})
export class MetodoDePago {

  userEmail: string | undefined = '';
  productos: any[] = [];
  carritoItems: any[] = [];
  categorias: any[] = [];
  pedidoItems: any[] = [];
  detalleItems: any[] = [];
  carrito: any[] = [];
  total: number = 0;
  estado: string = 'En preparación';
  nombres: string = '';
  apellidos: string = '';
  telefono: string = '';
  profileItems: any[] = [];
  procesandoPago: boolean = false;

  constructor(private supabase: SupabaseService, private router: Router) {

  }

  async ngOnInit() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      this.router.navigate(['/login']);
    } else {
      this.userEmail = user.email;

      await this.cargarCarrito();
      this.actualizarTotal();
      await this.cargarProfile();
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
        producto_id,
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
    this.estado = 'En preparación';
  }

  async agregarAlPedido() {
    if (this.procesandoPago) return;

    const { data: { user } } = await this.supabase.supabase.auth.getUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    if (this.carritoItems.length === 0) {
      await Swal.fire({
        title: 'Carrito vacío',
        text: 'Agrega productos al carrito antes de realizar el pago.',
        icon: 'warning',
      });
      return;
    }

    this.procesandoPago = true;
    this.actualizarTotal();

    try {
      const { data: nuevoPedido, error } = await this.supabase.supabase
        .from('pedidos')
        .insert([{
          user_id: user.id,
          total: this.total,
          estado: 'En preparación'
        }])
        .select()
        .single();

      if (error || !nuevoPedido) {
        console.error('Error al crear pedido:', error);
        await Swal.fire('Error', error?.message || 'No se pudo registrar el pedido.', 'error');
        return;
      }

      const itemsParaInsertar = this.carritoItems.map(item => ({
        pedido_id: nuevoPedido.id,
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        precio_unitario: item.productos?.precio ?? 0
      }));

      const { error: errorDetalles } = await this.supabase.supabase
        .from('detalles_pedido')
        .insert(itemsParaInsertar);

      if (errorDetalles) {
        console.error('Error en detalles:', errorDetalles.message);
        await Swal.fire('Error', 'Se creó el pedido, pero falló al guardar los detalles: ' + errorDetalles.message, 'error');
        return;
      }

      const { error: errorVaciar } = await this.supabase.supabase
        .from('carrito')
        .delete()
        .eq('user_id', user.id);

      if (errorVaciar) {
        console.error('Error al vaciar el carrito:', errorVaciar);
      } else {
        this.carritoItems = [];
        this.total = 0;
      }

      await Swal.fire({
        title: '¡Pedido registrado!',
        icon: 'success',
        draggable: true
      });

      await this.router.navigate(['/detalles-del-pedido'], {
        queryParams: { pedidoId: nuevoPedido.id }
      });
    } finally {
      this.procesandoPago = false;
    }
  }

  async cargarProfile() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      this.profileItems = [];
      return;
    }

    const { data, error } = await this.supabase.supabase
      .from('profiles')
      .select(`
        id,
        nombre,
        apellido
      `)
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Error al cargar perfil:', error);
    } else if (data) {
      this.profileItems = [data];
      this.nombres = data.nombre ?? '';
      this.apellidos = data.apellido ?? '';
    }

    this.telefono = user.user_metadata?.['telefono'] ?? '';
  }

  async agregarProfile() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      this.profileItems = [];
      this.router.navigate(['/login']);
      return;
    }

    const nombreLimpio = (this.nombres ?? '').trim();
    const apellidoLimpio = (this.apellidos ?? '').trim();
    const telefonoLimpio = String(this.telefono ?? '').trim();

    if (!nombreLimpio || !apellidoLimpio) {
      await Swal.fire('Campos requeridos', 'Ingresa tus nombres y apellidos.', 'warning');
      return;
    }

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
      console.error('Error al guardar perfil:', error);
      await Swal.fire('Error', error.message || 'No se pudieron guardar los datos.', 'error');
      return;
    }

    if (telefonoLimpio) {
      const { error: errorAuth } = await this.supabase.supabase.auth.updateUser({
        data: { telefono: telefonoLimpio }
      });
      if (errorAuth) {
        console.error('Error al guardar teléfono en metadata:', errorAuth);
      }
    }

    await this.cargarProfile();

    await Swal.fire({
      title: 'Datos guardados correctamente',
      icon: 'success',
      draggable: true
    });
  }

}
