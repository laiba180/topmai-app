import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ConfirmPinPageRoutingModule } from './confirm-pin-routing.module';

import { ConfirmPinPage } from './confirm-pin.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ConfirmPinPageRoutingModule,
    TranslateModule
  ],
  declarations: [ConfirmPinPage]
})
export class ConfirmPinPageModule {}
