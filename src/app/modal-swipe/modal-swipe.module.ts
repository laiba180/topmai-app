import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalSwipePageRoutingModule } from './modal-swipe-routing.module';

import { ModalSwipePage } from './modal-swipe.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalSwipePageRoutingModule,
  ],
  declarations: [ModalSwipePage],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ModalSwipePageModule { }
