import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ModalTrackingPageRoutingModule } from './modal-tracking-routing.module';

import { ModalTrackingPage } from './modal-tracking.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ModalTrackingPageRoutingModule
  ],
  declarations: [ModalTrackingPage]
})
export class ModalTrackingPageModule {}
