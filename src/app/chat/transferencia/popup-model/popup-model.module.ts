import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PopupModelPageRoutingModule } from './popup-model-routing.module';

import { PopupModelPage } from './popup-model.page';
import { QrCodeModule } from 'ng-qrcode';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PopupModelPageRoutingModule,
    QrCodeModule,
    TranslateModule
  ],
  declarations: [PopupModelPage]
})
export class PopupModelPageModule {}
