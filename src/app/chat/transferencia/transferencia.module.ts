import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { TransferenciaPageRoutingModule } from './transferencia-routing.module';

import { TransferenciaPage } from './transferencia.page';
import { QrCodeModule } from 'ng-qrcode';

import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    TransferenciaPageRoutingModule,
    QrCodeModule,
    TranslateModule
  ],
  declarations: [TransferenciaPage]
})
export class TransferenciaPageModule {}
