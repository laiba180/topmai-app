import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MapsLocationPage } from './maps-location.page';

const routes: Routes = [
  {
    path: '',
    component: MapsLocationPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MapsLocationPageRoutingModule {}
