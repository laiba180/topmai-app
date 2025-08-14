import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MyPublicationsPage } from './my-publications.page';

const routes: Routes = [
  {
    path: '',
    component: MyPublicationsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MyPublicationsPageRoutingModule {}
