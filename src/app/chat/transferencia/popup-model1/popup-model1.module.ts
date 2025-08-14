import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PopupModel1PageRoutingModule } from './popup-model1-routing.module';

import { PopupModel1Page } from './popup-model1.page';
import { QrCodeModule } from 'ng-qrcode';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PopupModel1PageRoutingModule,
    QrCodeModule,
    TranslateModule
  ],
  declarations: [PopupModel1Page]
})
export class PopupModel1PageModule {}
