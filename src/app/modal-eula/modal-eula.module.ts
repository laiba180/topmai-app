import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalEulaPageRoutingModule } from './modal-eula-routing.module';

import { ModalEulaPage } from './modal-eula.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalEulaPageRoutingModule
  ],
  declarations: [ModalEulaPage]
})
export class ModalEulaPageModule {}
