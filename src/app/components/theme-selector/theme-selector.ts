import { Component, inject } from '@angular/core';
import { ThemeMode, ThemeService } from '../../services/theme';

@Component({
  selector: 'app-theme-selector',
  template: `
    <select
      class="theme-select"
      aria-label="Seleccionar tema"
      [value]="theme.mode()"
      (change)="onThemeChange($event)">
      <option value="light">Claro</option>
      <option value="dark">Oscuro</option>
      <option value="system">Sistema</option>
    </select>
  `,
})
export class ThemeSelector {
  readonly theme = inject(ThemeService);

  onThemeChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as ThemeMode;
    this.theme.setMode(value);
  }
}
