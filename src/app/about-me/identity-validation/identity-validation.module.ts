import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { IdentityValidationPageRoutingModule } from './identity-validation-routing.module';

import { IdentityValidationPage } from './identity-validation.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    IdentityValidationPageRoutingModule
  ],
  declarations: [IdentityValidationPage]
})
export class IdentityValidationPageModule {}
