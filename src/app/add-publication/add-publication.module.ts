import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AddPublicationPageRoutingModule } from './add-publication-routing.module';

import { AddPublicationPage } from './add-publication.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    AddPublicationPageRoutingModule,
    TranslateModule
  ],
  declarations: [AddPublicationPage]
})
export class AddPublicationPageModule {}
