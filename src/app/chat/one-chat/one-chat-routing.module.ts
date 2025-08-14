import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OneChatPage } from './one-chat.page';

const routes: Routes = [
  {
    path: '',
    component: OneChatPage
  },
  {
    path: 'payment-dialog',
    loadChildren: () => import('./payment-dialog/payment-dialog.module').then( m => m.PaymentDialogPageModule)
  },
  {
    path: 'modal-tranfer',
    loadChildren: () => import('./modal-tranfer/modal-tranfer.module').then( m => m.ModalTranferPageModule)
  },
  {
    path: 'maps-location',
    loadChildren: () => import('./maps-location/maps-location.module').then( m => m.MapsLocationPageModule)
  },
  {
    path: 'config-chat',
    loadChildren: () => import('./config-chat/config-chat.module').then( m => m.ConfigChatPageModule)
  },
  {
    path: 'videocall',
    loadChildren: () => import('./videocall/videocall.module').then( m => m.VideocallModule)
  },  {
    path: 'audio',
    loadChildren: () => import('./audio/audio.module').then( m => m.AudioPageModule)
  }


];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OneChatPageRoutingModule {}
