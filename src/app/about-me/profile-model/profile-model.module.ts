import { NgModule } from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProfileModelPageRoutingModule } from './profile-model-routing.module';

import { ProfileModelPage } from './profile-model.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ProfileModelPageRoutingModule,
    TranslateModule
  ],
  declarations: [ProfileModelPage]
})
export class ProfileModelPageModule {}
