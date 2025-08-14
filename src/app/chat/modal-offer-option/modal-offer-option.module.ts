import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalOfferOptionPageRoutingModule } from './modal-offer-option-routing.module';

import { ModalOfferOptionPage } from './modal-offer-option.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalOfferOptionPageRoutingModule
  ],
  declarations: [ModalOfferOptionPage]
})
export class ModalOfferOptionPageModule {}
