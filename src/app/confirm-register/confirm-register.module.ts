import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ConfirmRegisterPageRoutingModule } from './confirm-register-routing.module';

import { ConfirmRegisterPage } from './confirm-register.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule, 
    ConfirmRegisterPageRoutingModule
  ],
  declarations: [ConfirmRegisterPage]
})
export class ConfirmRegisterPageModule {}
