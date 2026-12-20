import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../services/supabase';
import { ThemeSelector } from '../components/theme-selector/theme-selector';

@Component({
  selector: 'app-detalles-del-pedido',
  imports: [RouterLink, ThemeSelector],
  templateUrl: './detalles-del-pedido.html',
  styleUrl: './detalles-del-pedido.css',
})
export class DetallesDelPedido {

  userEmail: string | undefined = '';
  detalleItems: any[] = [];
  total: number = 0;
  estado: string = '';
  nombres: string = '';
  apellidos: string = '';
  telefono: string = '';

  constructor(
    private supabase: SupabaseService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  async ngOnInit() {
    const { data: { user } } = await this.supabase.supabase.auth.getUser();

    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.userEmail = user.email;
    const pedidoId = this.route.snapshot.queryParamMap.get('pedidoId');

    await Promise.all([
      this.cargarProfile(user.id, user.user_metadata),
      this.cargarPedidoActual(user.id, pedidoId)
    ]);
  }

  async cargarProfile(userId: string, userMetadata?: Record<string, any>) {
    const { data, error } = await this.supabase.supabase
      .from('profiles')
      .select('nombre, apellido')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error al cargar perfil:', error);
    } else if (data) {
      this.nombres = data.nombre ?? '';
      this.apellidos = data.apellido ?? '';
    }

    this.telefono = userMetadata?.['telefono'] ?? '';
  }

  async cargarPedidoActual(userId: string, pedidoId: string | null) {
    let query = this.supabase.supabase
      .from('pedidos')
      .select(`
        id,
        total,
        estado,
        created_at,
        detalles_pedido (
          id,
          cantidad,
          precio_unitario,
          producto_id,
          productos (nombre, precio)
        )
      `)
      .eq('user_id', userId);

    if (pedidoId) {
      query = query.eq('id', pedidoId);
    } else {
      query = query.order('created_at', { ascending: false }).limit(1);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error('Error al cargar pedido:', error);
      this.detalleItems = [];
      return;
    }

    if (data) {
      this.total = data.total ?? 0;
      this.estado = data.estado ?? '';
      this.detalleItems = data.detalles_pedido ?? [];
    } else {
      this.total = 0;
      this.estado = '';
      this.detalleItems = [];
    }
  }
}
