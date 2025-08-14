import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { QrSendPage } from './qr-send.page';

const routes: Routes = [
  {
    path: '',
    component: QrSendPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QrSendPageRoutingModule {}
