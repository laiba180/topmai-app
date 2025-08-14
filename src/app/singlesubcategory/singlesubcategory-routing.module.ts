import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SinglesubcategoryPage } from './singlesubcategory.page';

const routes: Routes = [
  {
    path: '',
    component: SinglesubcategoryPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SinglesubcategoryPageRoutingModule {}
