import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalRequestStorePageRoutingModule } from './modal-request-store-routing.module';

import { ModalRequestStorePage } from './modal-request-store.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalRequestStorePageRoutingModule
  ],
  declarations: [ModalRequestStorePage]
})
export class ModalRequestStorePageModule {}
