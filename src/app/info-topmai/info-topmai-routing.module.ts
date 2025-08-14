import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { InfoTopmaiPage } from './info-topmai.page';

const routes: Routes = [
  {
    path: '',
    component: InfoTopmaiPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InfoTopmaiPageRoutingModule {}
