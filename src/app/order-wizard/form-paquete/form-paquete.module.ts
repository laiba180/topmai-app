import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IonicModule } from '@ionic/angular';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';

import { FormPaquetePageRoutingModule } from './form-paquete-routing.module';

import { FormPaquetePage } from './form-paquete.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ReactiveFormsModule,
    FormPaquetePageRoutingModule
  ],
  declarations: [FormPaquetePage]
})
export class FormPaquetePageModule {}