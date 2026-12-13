import { Component } from '@angular/core';
import { SupabaseService } from '../services/supabase';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-lista-objetos',
  imports: [RouterLink, CommonModule],
  templateUrl: './lista-objetos.html',
  styleUrl: './lista-objetos.css',
})
export class ListaObjetos {

  userEmail: string | undefined = '';
  productos: any[] = [];
  carritoItems: any[] = [];
  total: any;

  constructor(
    private fb: FormBuilder,
    private supabase: SupabaseService,
    private router: Router
  ) { }

  async ngOnInit() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();


    if (!user) {
      this.router.navigate(['/login']);
    } else {
      this.userEmail = user.email;

      await this.cargarProductos();
      await this.cargarCarrito();
      await this.actualizarTotal();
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

  async cargarProductos() {
    const { data, error } = await this.supabase.supabase
      .from('productos')
      .select(`
        id,
      nombre,
      precio,
      stock,
      imagen_url,
      descripcion,
      categoria
    `);

    if (error) console.error(error);
    else this.productos = data;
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

  async agregarAlCarrito(producto: any) {

    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      alert('Debes iniciar sesión para comprar');
      return;
    }

    const { error } = await this.supabase.supabase
      .from('carrito')
      .insert([
        {
          user_id: user.id,
          producto_id: producto.id,
          imagen_id: producto.imagen_url,
          cantidad: 1
        }

      ]);

    if (error) {
      console.error('Error al agregar:', error);
      await Swal.fire('Error', 'No se pudo agregar al carrito', 'error');
    } else {
      await this.cargarCarrito();
      this.actualizarTotal();
      await Swal.fire({
        title: `${producto.nombre} añadido al carrito`,
        icon: 'success',
        draggable: true
      });
    }
  }

  verDetalle(producto: any) {
    Swal.fire(
      `Nombre: ${producto.nombre || 'Sin nombre'}
        Precio: ${producto.precio || 'Sin precio'}
        Descripción: ${producto.descripcion || 'Sin descripción'}
        Stock: ${producto.stock || 'Sin stock'}
        Categoria: ${producto.categoria || 'Sin categoria'}`
    );
  }

  irAModificar(producto: any) {
    this.supabase.setProducto(producto);
    this.router.navigate(['/modificar-objetos'], {
      queryParams: { id: producto.id }
    });
  }

  async eliminarDelCarrito(itemId: string) {

    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: "No podrás revertir esto",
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
        await Swal.fire('Error', 'No se pudo eliminar el producto del carrito', 'error');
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

  async eliminarProducto(producto_id: string) {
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
      const { data: enCarrito, error: errorCarrito } = await this.supabase.supabase
        .from('carrito')
        .select('id')
        .eq('producto_id', producto_id)
        .limit(1);

      if (errorCarrito) {
        console.error('Error al verificar carrito:', errorCarrito);
        await Swal.fire('Error', 'No se pudo verificar si el producto está en uso.', 'error');
        return;
      }

      if (enCarrito && enCarrito.length > 0) {
        await Swal.fire({
          icon: 'error',
          title: 'Error...',
          text: 'No puedes borrar este producto porque alguien lo tiene en su carrito.',
        });
        return;
      }

      const { error } = await this.supabase.supabase
        .from('productos')
        .delete()
        .eq('id', producto_id);

      if (error) {
        console.error('Error al eliminar:', error);
        await Swal.fire('Error', error.message || 'No se pudo eliminar el producto.', 'error');
      } else {
        await this.cargarProductos();
        await Swal.fire({
          title: 'Producto Eliminado',
          icon: 'success'
        });
      }
    }
  }
}