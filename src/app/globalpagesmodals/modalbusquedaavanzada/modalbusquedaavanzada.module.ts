import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalbusquedaavanzadaPageRoutingModule } from './modalbusquedaavanzada-routing.module';

import { ModalbusquedaavanzadaPage } from './modalbusquedaavanzada.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalbusquedaavanzadaPageRoutingModule
  ],
  declarations: [ModalbusquedaavanzadaPage]
})
export class ModalbusquedaavanzadaPageModule {}
