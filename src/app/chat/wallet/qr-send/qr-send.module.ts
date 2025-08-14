import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { QrSendPageRoutingModule } from './qr-send-routing.module';

import { QrSendPage } from './qr-send.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    QrSendPageRoutingModule
  ],
  declarations: [QrSendPage]
})
export class QrSendPageModule {}
