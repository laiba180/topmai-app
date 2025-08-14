import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalpageneedlogginPageRoutingModule } from './modalpageneedloggin-routing.module';

import { ModalpageneedlogginPage } from './modalpageneedloggin.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalpageneedlogginPageRoutingModule
  ],
  declarations: [ModalpageneedlogginPage]
})
export class ModalpageneedlogginPageModule {}
