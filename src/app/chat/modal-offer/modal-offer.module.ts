import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalOfferPageRoutingModule } from './modal-offer-routing.module';

import { ModalOfferPage } from './modal-offer.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalOfferPageRoutingModule
  ],
  declarations: [ModalOfferPage]
})
export class ModalOfferPageModule {}
