import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalSelectPayPageRoutingModule } from './modal-select-pay-routing.module';

import { ModalSelectPayPage } from './modal-select-pay.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalSelectPayPageRoutingModule
  ],
  declarations: [ModalSelectPayPage]
})
export class ModalSelectPayPageModule {}
