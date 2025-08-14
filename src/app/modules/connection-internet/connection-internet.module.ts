import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { ConnectionInternetComponent } from '../../connection-internet/connection-internet.component';


@NgModule({
  declarations: [ConnectionInternetComponent],
  exports: [ConnectionInternetComponent],
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class ConnectionInternetModule { }
