import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CreatePinPageRoutingModule } from './create-pin-routing.module';

import { CreatePinPage } from './create-pin.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    CreatePinPageRoutingModule,
    TranslateModule
  ],
  declarations: [CreatePinPage]
})
export class CreatePinPageModule {}
