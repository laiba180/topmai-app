import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PageneedlogginPage } from './pageneedloggin.page';

const routes: Routes = [
  {
    path: '',
    component: PageneedlogginPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PageneedlogginPageRoutingModule {}
