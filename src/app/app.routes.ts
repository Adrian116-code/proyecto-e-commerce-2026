import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Home } from './components/home/home';
import { AdminDashboard } from './components/admin-dashboard/admin-dashboard';
import { adminGuard } from './auth/admin-guard';
import { authGuard } from './auth/auth-guard';
import { CarritoDeCompras } from './carrito-de-compras/carrito-de-compras';
import { MetodoDePago } from './metodo-de-pago/metodo-de-pago';
import { DetallesDelPedido } from './detalles-del-pedido/detalles-del-pedido';
import { CrearObjetos } from './crear-objetos/crear-objetos';
import { ListaObjetos } from './lista-objetos/lista-objetos';
import { ModificarObjetos } from './modificar-objetos/modificar-objetos';
import { Perfil } from './components/perfil/perfil';

export const routes: Routes = [
  { path: 'home', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: 'perfil',
    component: Perfil,
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    component: AdminDashboard,
    canActivate: [adminGuard]
  },
  {
    path: 'carrito-de-compras',
    component: CarritoDeCompras,
    canActivate: [authGuard]
  },
  {
    path: 'metodo-de-pago',
    component: MetodoDePago,
    canActivate: [authGuard]
  },
  {
    path: 'detalles-del-pedido',
    component: DetallesDelPedido,
    canActivate: [authGuard]
  },
  {
    path: 'crear-objetos',
    component: CrearObjetos,
    canActivate: [adminGuard]
  },
  {
    path: 'lista-objetos',
    component: ListaObjetos,
    canActivate: [adminGuard]
  },
  {
    path: 'modificar-objetos',
    component: ModificarObjetos,
    canActivate: [adminGuard]
  },
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: '**', redirectTo: '/home' }
];
