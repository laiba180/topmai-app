import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalStorePageRoutingModule } from './modal-store-routing.module';

import { ModalStorePage } from './modal-store.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ModalStorePageRoutingModule
  ],
  declarations: [ModalStorePage]
})
export class ModalStorePageModule {}
