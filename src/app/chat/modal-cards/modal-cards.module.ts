import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalCardsPageRoutingModule } from './modal-cards-routing.module';

import { ModalCardsPage } from './modal-cards.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ModalCardsPageRoutingModule
  ],
  declarations: [ModalCardsPage]
})
export class ModalCardsPageModule {}
