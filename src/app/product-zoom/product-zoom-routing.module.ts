import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ProductZoomPage } from './product-zoom.page';

const routes: Routes = [
  {
    path: '',
    component: ProductZoomPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProductZoomPageRoutingModule {}
