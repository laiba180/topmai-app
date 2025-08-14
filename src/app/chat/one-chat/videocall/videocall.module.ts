import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular'; // 👈 IMPORTANTE

import { VideocallRoutingModule } from './videocall-routing.module';

import { VideocallPage } from './videocall.page';

@NgModule({
  declarations: [VideocallPage],
  imports: [
    CommonModule,
    IonicModule,
    VideocallRoutingModule
  ]
})
export class VideocallModule { }
