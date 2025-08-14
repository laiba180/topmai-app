import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalbusquedaavanzadaPage } from './modalbusquedaavanzada.page';

const routes: Routes = [
  {
    path: '',
    component: ModalbusquedaavanzadaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalbusquedaavanzadaPageRoutingModule {}
