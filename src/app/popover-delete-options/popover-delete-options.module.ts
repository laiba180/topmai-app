import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';  // Importa IonicModule
import { PopoverDeleteOptionsComponent } from './popover-delete-options.component'; // Importa el componente

@NgModule({
  declarations: [
    PopoverDeleteOptionsComponent,  // Declara el componente aquí
  ],
  imports: [
    CommonModule,
    IonicModule,  // Agrega IonicModule aquí
  ],
  exports: [
    PopoverDeleteOptionsComponent   // Exporta el componente si lo usarás fuera de este módulo
  ]
})
export class PopoverDeleteOptionsModule { }
