import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PopoverPostPage } from './popover-post.page';

const routes: Routes = [
  {
    path: '',
    component: PopoverPostPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PopoverPostPageRoutingModule {}