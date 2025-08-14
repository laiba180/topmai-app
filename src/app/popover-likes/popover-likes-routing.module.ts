import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PopoverLikesPage } from './popover-likes.page';

const routes: Routes = [
  {
    path: '',
    component: PopoverLikesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PopoverLikesPageRoutingModule {}
