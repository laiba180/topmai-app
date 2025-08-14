import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PublicationDetailPage } from './publication-detail.page';

const routes: Routes = [
  {
    path: '',
    component: PublicationDetailPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PublicationDetailPageRoutingModule {}
