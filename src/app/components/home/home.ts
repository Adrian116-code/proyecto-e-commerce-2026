import { Component } from '@angular/core';
import { SupabaseService } from '../../services/supabase';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ThemeSelector } from '../theme-selector/theme-selector';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule, ThemeSelector],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  userEmail: string | undefined = '';
  userNombre: string = '';
  isAdmin: boolean = false;
  cargandoProductos: boolean = true;
  productos: any[] = [];
  carritoItems: any[] = [];
  total: number = 0;
  busqueda: string = '';
  categoriaSeleccionada: string = 'Todas';

  constructor(
    private supabase: SupabaseService,
    private router: Router
  ) { }

  get categorias(): string[] {
    const unicas = new Set(
      this.productos
        .map(p => (p.categoria || '').trim())
        .filter((c: string) => c.length > 0)
    );
    return ['Todas', ...Array.from(unicas)];
  }

  get productosFiltrados(): any[] {
    const texto = this.busqueda.trim().toLowerCase();
    return this.productos.filter(p => {
      const coincideCategoria =
        this.categoriaSeleccionada === 'Todas' || p.categoria === this.categoriaSeleccionada;
      const coincideTexto =
        !texto ||
        (p.nombre || '').toLowerCase().includes(texto) ||
        (p.descripcion || '').toLowerCase().includes(texto);
      return coincideCategoria && coincideTexto;
    });
  }

  get cantidadCarrito(): number {
    return this.carritoItems.reduce((acc, item) => acc + (item.cantidad ?? 1), 0);
  }

  async ngOnInit() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (user) {
      this.userEmail = user.email;
      this.isAdmin = user.user_metadata?.['role'] === 'admin';
    }

    await Promise.all([
      this.cargarProductos(),
      this.cargarCarrito(),
      user ? this.cargarNombreUsuario(user.id) : Promise.resolve()
    ]);
    this.actualizarTotal();
  }

  async cargarNombreUsuario(userId: string) {
    const { data } = await this.supabase.supabase
      .from('profiles')
      .select('nombre')
      .eq('id', userId)
      .maybeSingle();

    if (data?.nombre) {
      this.userNombre = data.nombre;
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
    this.cargandoProductos = true;
    try {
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

      if (error) {
        console.error(error);
        this.productos = [];
      } else {
        this.productos = data || [];
      }
    } finally {
      this.cargandoProductos = false;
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
      this.userEmail = '';
      this.userNombre = '';
      this.isAdmin = false;
      this.carritoItems = [];
      this.total = 0;
      this.router.navigate(['/login']);
    }
  }

  async agregarAlCarrito(producto: any) {
    if ((producto.stock ?? 0) <= 0) {
      await Swal.fire('Sin stock', 'Este producto está agotado.', 'warning');
      return;
    }

    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      const result = await Swal.fire({
        title: 'Inicia sesión',
        text: 'Debes iniciar sesión para comprar',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Iniciar Sesión'
      });

      if (result.isConfirmed) {
        this.router.navigate(['/login']);
      }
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
        },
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
      Precio: ${producto.precio ?? 'Sin precio'}
      Descripción: ${producto.descripcion || 'Sin descripción'}
      Stock: ${producto.stock ?? 'Sin stock'}
      Categoría: ${producto.categoria || 'Sin categoría'}`
    );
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