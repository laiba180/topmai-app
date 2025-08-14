import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PresentationPageRoutingModule } from './presentation-routing.module';

import { PresentationPage } from './presentation.page';
//import { RecaptchaModule } from 'ng-recaptcha';

@NgModule({
  imports: [
    CommonModule,
    //RecaptchaModule,
    FormsModule,
    IonicModule,
    PresentationPageRoutingModule
  ],
  declarations: [PresentationPage]
})
export class PresentationPageModule {}
 