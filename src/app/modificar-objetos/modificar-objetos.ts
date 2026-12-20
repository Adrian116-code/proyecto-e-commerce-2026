import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../services/supabase';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterOutlet, RouterLink } from '@angular/router';
import { ThemeSelector } from '../components/theme-selector/theme-selector';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-modificar-objetos',
  imports: [RouterOutlet, RouterLink, ReactiveFormsModule, ThemeSelector],
  templateUrl: './modificar-objetos.html',
  styleUrl: './modificar-objetos.css',
})
export class ModificarObjetos implements OnInit {

  productoForm: FormGroup;
  productoId: string = '';
  categorias: any[] = [];

  constructor(
    private fb: FormBuilder,
    private supabase: SupabaseService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.productoForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      precio: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      categoria: ['', Validators.required],
      imagen_url: ['']
    });
  }

  async ngOnInit() {
    const { data: categoriasData } = await this.supabase.supabase.from('categorias').select('*');
    if (categoriasData) this.categorias = categoriasData;

    let productoData = this.supabase.getProducto();

    if (!productoData) {
      const idParam = this.route.snapshot.queryParamMap.get('id');
      if (idParam) {
        const { data, error } = await this.supabase.supabase
          .from('productos')
          .select('id, nombre, precio, stock, imagen_url, descripcion, categoria')
          .eq('id', idParam)
          .maybeSingle();
        if (!error && data) {
          productoData = data;
        }
      }
    }

    if (productoData) {
      this.productoId = productoData.id;

      this.productoForm.patchValue({
        nombre: productoData.nombre,
        descripcion: productoData.descripcion,
        precio: productoData.precio,
        stock: productoData.stock,
        categoria: productoData.categoria,
        imagen_url: productoData.imagen_url
      });
    } else {
      await Swal.fire('Aviso', 'Selecciona un producto para modificar.', 'warning');
      this.router.navigate(['/lista-objetos']);
    }
  }

  async modificarProducto() {
    if (this.productoForm.invalid || !this.productoId) return;

    Swal.fire({ title: 'Actualizando...', didOpen: () => Swal.showLoading() });

    const { categoria } = this.productoForm.value;
    const catSeleccionada = this.categorias.find(c => c.nombre === categoria);
    const payload = {
      ...this.productoForm.value,
      categoria_id: catSeleccionada ? catSeleccionada.id : null
    };

    const { error } = await this.supabase.supabase
      .from('productos')
      .update(payload)
      .eq('id', this.productoId);

    Swal.close();

    if (error) {
      await Swal.fire('Error', error.message, 'error');
    } else {
      await Swal.fire('¡Actualizado!', 'El producto se modificó correctamente', 'success');
      this.supabase.clearProductoEdicion();
      this.router.navigate(['/lista-objetos']);
    }
  }
}